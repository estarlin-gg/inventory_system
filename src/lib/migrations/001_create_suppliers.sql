-- ============================================================================
-- 001_create_suppliers.sql
-- Proveedores, vínculos producto-proveedor, inversiones y reglas de stock.
-- Migración idempotente: se puede ejecutar varias veces.
-- ============================================================================

-- ─── Proveedores ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS suppliers (
  supplier_id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tablas creadas con una versión anterior de la migración no tenían user_id.
ALTER TABLE suppliers
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_suppliers_user_id ON suppliers(user_id);

ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can manage suppliers" ON suppliers;
DROP POLICY IF EXISTS "Users can manage their own suppliers" ON suppliers;

CREATE POLICY "Users can manage their own suppliers"
  ON suppliers
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─── Columnas adicionales de productos ─────────────────────────────────────
ALTER TABLE products ADD COLUMN IF NOT EXISTS cost NUMERIC NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS discount NUMERIC NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS final_price NUMERIC NOT NULL DEFAULT 0;

-- `final_price` se recalcula en el servidor cada vez que cambian precio o
-- descuento, sin importar desde dónde se haga el INSERT/UPDATE.
CREATE OR REPLACE FUNCTION public.set_product_final_price()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.final_price := GREATEST(
    0,
    COALESCE(NEW.price, 0)
      - COALESCE(NEW.price, 0)
        * LEAST(GREATEST(COALESCE(NEW.discount, 0), 0), 100) / 100
  );
  RETURN NEW;
END;
$$;

-- Solo se crea el trigger si `final_price` NO es una columna generada. Si ya
-- es generada, Postgres la calcula sola y no se puede escribir en ella (ni
-- siquiera desde un trigger BEFORE).
DO $$
DECLARE
  v_generated "char";
  v_expression TEXT;
BEGIN
  SELECT a.attgenerated, pg_get_expr(d.adbin, d.adrelid)
  INTO v_generated, v_expression
  FROM pg_attribute a
  LEFT JOIN pg_attrdef d
    ON d.adrelid = a.attrelid
   AND d.adnum = a.attnum
  WHERE a.attrelid = 'products'::regclass
    AND a.attname = 'final_price'
    AND NOT a.attisdropped;

  IF v_generated = 's' THEN
    DROP TRIGGER IF EXISTS products_set_final_price ON products;
    RAISE NOTICE
      'products.final_price ya es una columna generada (%). Se conserva tal cual.',
      v_expression;

    IF v_expression IS NULL
       OR position('discount' IN lower(v_expression)) = 0 THEN
      RAISE WARNING
        'La expresión de products.final_price no usa discount. Si esperas que el descuento afecte final_price, ajusta la columna generada manualmente.';
    END IF;
  ELSE
    DROP TRIGGER IF EXISTS products_set_final_price ON products;
    CREATE TRIGGER products_set_final_price
      BEFORE INSERT OR UPDATE ON products
      FOR EACH ROW
      EXECUTE FUNCTION public.set_product_final_price();

    UPDATE products
    SET final_price = GREATEST(
      0,
      COALESCE(price, 0)
        - COALESCE(price, 0)
          * LEAST(GREATEST(COALESCE(discount, 0), 0), 100) / 100
    );
  END IF;
END $$;

-- Costo de adquisición por línea de venta (para calcular inversión real).
ALTER TABLE sale_products ADD COLUMN IF NOT EXISTS cost NUMERIC NOT NULL DEFAULT 0;

-- ─── Vínculo producto ↔ proveedor ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS product_suppliers (
  product_id INTEGER NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
  supplier_id INTEGER NOT NULL REFERENCES suppliers(supplier_id) ON DELETE CASCADE,
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  PRIMARY KEY (product_id, supplier_id)
);

CREATE INDEX IF NOT EXISTS idx_product_suppliers_supplier
  ON product_suppliers(supplier_id);

-- Necesario para el UPSERT (ON CONFLICT) de las inversiones.
-- Si una versión anterior dejó vínculos duplicados, se conserva uno solo
-- (el de mayor stock) antes de crear el índice único.
DELETE FROM product_suppliers ps
USING (
  SELECT
    ctid,
    row_number() OVER (
      PARTITION BY product_id, supplier_id
      ORDER BY stock DESC, ctid DESC
    ) AS rn
  FROM product_suppliers
) ranked
WHERE ps.ctid = ranked.ctid
  AND ranked.rn > 1;

CREATE UNIQUE INDEX IF NOT EXISTS product_suppliers_product_supplier_key
  ON product_suppliers(product_id, supplier_id);

ALTER TABLE product_suppliers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their own product suppliers" ON product_suppliers;

CREATE POLICY "Users can manage their own product suppliers"
  ON product_suppliers
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM products p
      WHERE p.product_id = product_suppliers.product_id
        AND p.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM products p
      WHERE p.product_id = product_suppliers.product_id
        AND p.user_id = auth.uid()
    )
  );

-- ─── Inversiones ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS investments (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  supplier_id INTEGER NOT NULL REFERENCES suppliers(supplier_id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_cost NUMERIC NOT NULL DEFAULT 0 CHECK (unit_cost >= 0),
  total_cost NUMERIC GENERATED ALWAYS AS (quantity * unit_cost) STORED,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_investments_user_id ON investments(user_id);
CREATE INDEX IF NOT EXISTS idx_investments_supplier ON investments(supplier_id);
CREATE INDEX IF NOT EXISTS idx_investments_product ON investments(product_id);

-- Compatibilidad con tablas creadas por versiones anteriores.
ALTER TABLE investments
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE investments
  ADD COLUMN IF NOT EXISTS total_cost NUMERIC GENERATED ALWAYS AS (quantity * unit_cost) STORED;

ALTER TABLE investments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their own investments" ON investments;

CREATE POLICY "Users can manage their own investments"
  ON investments
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─── Inversión atómica: inversión + stock producto + stock proveedor ────────
CREATE OR REPLACE FUNCTION public.register_investment(
  p_supplier_id INTEGER,
  p_product_id INTEGER,
  p_quantity INTEGER,
  p_unit_cost NUMERIC,
  p_note TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_investment investments;
  v_product_name TEXT;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'No hay usuario autenticado';
  END IF;
  IF p_quantity IS NULL OR p_quantity <= 0 THEN
    RAISE EXCEPTION 'La cantidad debe ser mayor que 0';
  END IF;
  IF p_unit_cost IS NULL OR p_unit_cost < 0 THEN
    RAISE EXCEPTION 'El costo no puede ser negativo';
  END IF;

  SELECT product_name
  INTO v_product_name
  FROM products
  WHERE product_id = p_product_id
    AND user_id = v_user;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Producto no encontrado';
  END IF;

  PERFORM 1
  FROM suppliers
  WHERE supplier_id = p_supplier_id
    AND user_id = v_user;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Proveedor no encontrado';
  END IF;

  -- `total_cost` puede ser una columna generada o una columna normal.
  IF EXISTS (
    SELECT 1
    FROM pg_attribute
    WHERE attrelid = 'investments'::regclass
      AND attname = 'total_cost'
      AND attgenerated = 's'
  ) THEN
    INSERT INTO investments (
      user_id, supplier_id, product_id, quantity, unit_cost, note
    )
    VALUES (
      v_user, p_supplier_id, p_product_id, p_quantity, p_unit_cost,
      NULLIF(btrim(COALESCE(p_note, '')), '')
    )
    RETURNING * INTO v_investment;
  ELSE
    INSERT INTO investments (
      user_id, supplier_id, product_id, quantity, unit_cost, total_cost, note
    )
    VALUES (
      v_user, p_supplier_id, p_product_id, p_quantity, p_unit_cost,
      p_quantity * p_unit_cost,
      NULLIF(btrim(COALESCE(p_note, '')), '')
    )
    RETURNING * INTO v_investment;
  END IF;
  -- Stock real del producto (el que usa el punto de venta).
  UPDATE products
  SET stock = stock + p_quantity
  WHERE product_id = p_product_id
    AND user_id = v_user;

  -- Stock atribuido al proveedor.
  INSERT INTO product_suppliers (product_id, supplier_id, stock)
  VALUES (p_product_id, p_supplier_id, p_quantity)
  ON CONFLICT (product_id, supplier_id)
  DO UPDATE SET stock = product_suppliers.stock + EXCLUDED.stock;

  RETURN to_jsonb(v_investment)
    || jsonb_build_object('product_name', v_product_name);
END;
$$;

-- ─── Eliminación atómica: inversión - stock producto - stock proveedor ──────
CREATE OR REPLACE FUNCTION public.delete_investment(p_investment_id BIGINT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_investment investments;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'No hay usuario autenticado';
  END IF;

  SELECT *
  INTO v_investment
  FROM investments
  WHERE id = p_investment_id
    AND user_id = v_user
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Inversión no encontrada';
  END IF;

  DELETE FROM investments
  WHERE id = p_investment_id
    AND user_id = v_user;

  UPDATE products
  SET stock = GREATEST(0, stock - v_investment.quantity)
  WHERE product_id = v_investment.product_id
    AND user_id = v_user;

  UPDATE product_suppliers
  SET stock = GREATEST(0, stock - v_investment.quantity)
  WHERE product_id = v_investment.product_id
    AND supplier_id = v_investment.supplier_id;
END;
$$;

-- ─── Ventas: descontar el stock atribuido a proveedores ────────────────────
-- El RPC de venta ya descuenta `products.stock`. Este trigger mantiene
-- sincronizado el stock por proveedor sin tocar el flujo de venta existente.
CREATE OR REPLACE FUNCTION public.allocate_sale_product_supplier_stock()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_remaining INTEGER := COALESCE(NEW.quantity, 0);
  v_row RECORD;
  v_take INTEGER;
BEGIN
  IF NEW.product_id IS NULL OR v_remaining <= 0 THEN
    RETURN NEW;
  END IF;

  FOR v_row IN
    SELECT supplier_id, stock
    FROM product_suppliers
    WHERE product_id = NEW.product_id
      AND stock > 0
    ORDER BY stock DESC, supplier_id
  LOOP
    EXIT WHEN v_remaining <= 0;

    v_take := LEAST(v_row.stock, v_remaining);

    UPDATE product_suppliers
    SET stock = stock - v_take
    WHERE product_id = NEW.product_id
      AND supplier_id = v_row.supplier_id;

    v_remaining := v_remaining - v_take;
  END LOOP;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS sale_products_allocate_supplier_stock ON sale_products;
CREATE TRIGGER sale_products_allocate_supplier_stock
  AFTER INSERT ON sale_products
  FOR EACH ROW
  EXECUTE FUNCTION public.allocate_sale_product_supplier_stock();

-- ─── Permisos de las funciones ──────────────────────────────────────────────
REVOKE ALL ON FUNCTION public.register_investment(INTEGER, INTEGER, INTEGER, NUMERIC, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.register_investment(INTEGER, INTEGER, INTEGER, NUMERIC, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.delete_investment(BIGINT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_investment(BIGINT) TO authenticated;
