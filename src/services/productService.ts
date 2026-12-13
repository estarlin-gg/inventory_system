import { supabase } from "../lib/supabase";
import { getEffectiveUnitPrice } from "../helpers/productPricing";
import {
  Product,
  ProductCreate,
  ProductSupplierPair,
} from "../models/product";

const getCurrentUserId = async (): Promise<string> => {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) throw new Error("No hay usuario autenticado");
  return user.id;
};

const clampDiscount = (discount?: number | null): number => {
  const value = Number(discount ?? 0);
  if (!Number.isFinite(value)) return 0;
  return Math.min(Math.max(value, 0), 100);
};

/**
 * `final_price` no siempre viene calculado desde la base de datos.
 * Lo normalizamos en cliente para que toda la UI use el mismo precio.
 */
const normalizeProduct = (product: Product): Product => ({
  ...product,
  final_price: getEffectiveUnitPrice(product),
});

const getProducts = async (): Promise<Product[]> => {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("user_id", userId);
  if (error) throw error;
  return ((data ?? []) as Product[]).map(normalizeProduct);
};

const createProduct = async (p: ProductCreate): Promise<Product> => {
  const userId = await getCurrentUserId();
  const discount = clampDiscount(p.discount);

  // `final_price` no se envía: lo calcula el servidor (columna generada o
  // trigger de la migración). Escribirlo falla si la columna es generada.
  const { data, error } = await supabase
    .from("products")
    .insert({
      ...p,
      product_name: p.product_name.trim(),
      description: p.description?.trim() || null,
      discount,
      user_id: userId,
    })
    .select()
    .single();
  if (error) throw error;
  return normalizeProduct(data as Product);
};

const updateProduct = async (
  id: number,
  p: Partial<ProductCreate>
): Promise<Product> => {
  const userId = await getCurrentUserId();
  const payload: Record<string, unknown> = {};

  if (p.product_name !== undefined) payload.product_name = p.product_name.trim();
  if (p.description !== undefined)
    payload.description = p.description?.trim() || null;
  if (p.price !== undefined) payload.price = p.price;
  if (p.cost !== undefined) payload.cost = p.cost;
  if (p.stock !== undefined) payload.stock = p.stock;
  if (p.discount !== undefined) payload.discount = clampDiscount(p.discount);

  const { data, error } = await supabase
    .from("products")
    .update(payload)
    .eq("product_id", id)
    .eq("user_id", userId)
    .select()
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Producto no encontrado");
  return normalizeProduct(data as Product);
};

const deleteProduct = async (id: number): Promise<void> => {
  const userId = await getCurrentUserId();

  // Limpiar relaciones operativas antes de borrar el producto para evitar
  // registros huérfanos o errores de llave foránea.
  const { error: linkError } = await supabase
    .from("product_suppliers")
    .delete()
    .eq("product_id", id);
  if (linkError) throw linkError;

  const { error: investmentError } = await supabase
    .from("investments")
    .delete()
    .eq("product_id", id)
    .eq("user_id", userId);
  if (investmentError) throw investmentError;

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("product_id", id)
    .eq("user_id", userId);
  if (error) throw error;
};

const assertProductOwnership = async (
  productId: number,
  userId: string
): Promise<void> => {
  const { data, error } = await supabase
    .from("products")
    .select("product_id")
    .eq("product_id", productId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Producto no encontrado");
};

const addProductToSupplier = async (
  productId: number,
  supplierId: number
): Promise<void> => {
  const userId = await getCurrentUserId();
  await assertProductOwnership(productId, userId);

  const { data: supplier, error: supplierError } = await supabase
    .from("suppliers")
    .select("supplier_id")
    .eq("supplier_id", supplierId)
    .eq("user_id", userId)
    .maybeSingle();
  if (supplierError) throw supplierError;
  if (!supplier) throw new Error("Proveedor no encontrado");

  const { data: existing, error: existingError } = await supabase
    .from("product_suppliers")
    .select("product_id")
    .eq("product_id", productId)
    .eq("supplier_id", supplierId)
    .maybeSingle();
  if (existingError) throw existingError;
  if (existing) return;

  const { error } = await supabase
    .from("product_suppliers")
    .insert({ product_id: productId, supplier_id: supplierId, stock: 0 });
  if (error) throw error;
};

const removeProductFromSupplier = async (
  productId: number,
  supplierId: number
): Promise<void> => {
  const userId = await getCurrentUserId();
  await assertProductOwnership(productId, userId);

  // Al desvincular, las inversiones de ese par quedarían huérfanas.
  const { error: investmentError } = await supabase
    .from("investments")
    .delete()
    .eq("product_id", productId)
    .eq("supplier_id", supplierId)
    .eq("user_id", userId);
  if (investmentError) throw investmentError;

  const { error } = await supabase
    .from("product_suppliers")
    .delete()
    .eq("product_id", productId)
    .eq("supplier_id", supplierId);
  if (error) throw error;
};

const getProductSuppliers = async (productId: number): Promise<number[]> => {
  const userId = await getCurrentUserId();
  await assertProductOwnership(productId, userId);

  const { data, error } = await supabase
    .from("product_suppliers")
    .select("supplier_id")
    .eq("product_id", productId);
  if (error) throw error;
  return (data ?? []).map((r: { supplier_id: number }) => r.supplier_id);
};

const getAllProductSupplierPairs = async (): Promise<
  ProductSupplierPair[]
> => {
  const userId = await getCurrentUserId();

  // La tabla puente no tiene user_id: se filtra por los productos del usuario.
  const { data: userProducts, error: productsError } = await supabase
    .from("products")
    .select("product_id")
    .eq("user_id", userId);
  if (productsError) throw productsError;

  const productIds = (userProducts ?? []).map(
    (row: { product_id: number }) => row.product_id
  );
  if (productIds.length === 0) return [];

  const { data, error } = await supabase
    .from("product_suppliers")
    .select("product_id, supplier_id, stock")
    .in("product_id", productIds);
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((row) => ({
    product_id: Number(row.product_id),
    supplier_id: Number(row.supplier_id),
    stock: Number(row.stock ?? 0),
  }));
};

export const productService = {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductToSupplier,
  removeProductFromSupplier,
  getProductSuppliers,
  getAllProductSupplierPairs,
};
