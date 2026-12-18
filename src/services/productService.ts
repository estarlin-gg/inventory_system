import { supabase } from "../lib/supabase";
import { getEffectiveUnitPrice } from "../helpers/productPricing";
import {
  Product,
  ProductCreate,
  ProductSupplierPair,
} from "../models/product";

const getCurrentUserId = async (): Promise<string> => {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) throw new Error("No authenticated user found.");
  return user.id;
};

const isMissingUserIdColumnError = (error: unknown): boolean => {
  if (typeof error !== "object" || error === null) return false;
  const code = (error as { code?: unknown }).code;
  const message = String((error as { message?: unknown }).message ?? "");
  return code === "42703" && message.includes("user_id");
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
  const scoped = await supabase
    .from("products")
    .select("*")
    .eq("user_id", userId);

  if (!scoped.error) {
    return ((scoped.data ?? []) as Product[]).map(normalizeProduct);
  }

  if (!isMissingUserIdColumnError(scoped.error)) throw scoped.error;

  const fallback = await supabase.from("products").select("*");
  if (fallback.error) throw fallback.error;
  return ((fallback.data ?? []) as Product[]).map(normalizeProduct);
};

const createProduct = async (p: ProductCreate): Promise<Product> => {
  const userId = await getCurrentUserId();
  const discount = clampDiscount(p.discount);

  // `final_price` is server-managed (generated column or trigger).
  const basePayload = {
    ...p,
    product_name: p.product_name.trim(),
    description: p.description?.trim() || null,
    discount,
  };

  const scoped = await supabase
    .from("products")
    .insert({ ...basePayload, user_id: userId })
    .select()
    .single();

  if (!scoped.error) return normalizeProduct(scoped.data as Product);
  if (!isMissingUserIdColumnError(scoped.error)) throw scoped.error;

  const fallback = await supabase
    .from("products")
    .insert(basePayload)
    .select()
    .single();
  if (fallback.error) throw fallback.error;
  return normalizeProduct(fallback.data as Product);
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

  const scoped = await supabase
    .from("products")
    .update(payload)
    .eq("product_id", id)
    .eq("user_id", userId)
    .select()
    .maybeSingle();

  if (!scoped.error) {
    if (!scoped.data) throw new Error("Product not found.");
    return normalizeProduct(scoped.data as Product);
  }

  if (!isMissingUserIdColumnError(scoped.error)) throw scoped.error;

  const fallback = await supabase
    .from("products")
    .update(payload)
    .eq("product_id", id)
    .select()
    .maybeSingle();
  if (fallback.error) throw fallback.error;
  if (!fallback.data) throw new Error("Product not found.");
  return normalizeProduct(fallback.data as Product);
};

const deleteProduct = async (id: number): Promise<void> => {
  const userId = await getCurrentUserId();

  // Clean operational relations before deleting the product.
  const { error: linkError } = await supabase
    .from("product_suppliers")
    .delete()
    .eq("product_id", id);
  if (linkError) throw linkError;

  const invScoped = await supabase
    .from("investments")
    .delete()
    .eq("product_id", id)
    .eq("user_id", userId);
  if (invScoped.error && !isMissingUserIdColumnError(invScoped.error)) {
    throw invScoped.error;
  }
  if (invScoped.error && isMissingUserIdColumnError(invScoped.error)) {
    const invFallback = await supabase
      .from("investments")
      .delete()
      .eq("product_id", id);
    if (invFallback.error) throw invFallback.error;
  }

  const scoped = await supabase
    .from("products")
    .delete()
    .eq("product_id", id)
    .eq("user_id", userId);
  if (!scoped.error) return;
  if (!isMissingUserIdColumnError(scoped.error)) throw scoped.error;

  const fallback = await supabase
    .from("products")
    .delete()
    .eq("product_id", id);
  if (fallback.error) throw fallback.error;
};

const assertProductOwnership = async (
  productId: number,
  userId: string
): Promise<void> => {
  const scoped = await supabase
    .from("products")
    .select("product_id")
    .eq("product_id", productId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!scoped.error) {
    if (!scoped.data) throw new Error("Product not found.");
    return;
  }
  if (!isMissingUserIdColumnError(scoped.error)) throw scoped.error;

  const fallback = await supabase
    .from("products")
    .select("product_id")
    .eq("product_id", productId)
    .maybeSingle();
  if (fallback.error) throw fallback.error;
  if (!fallback.data) throw new Error("Product not found.");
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

  // product_suppliers has no user_id: scope through the user's products.
  const scoped = await supabase
    .from("products")
    .select("product_id")
    .eq("user_id", userId);

  let productIds: number[] = [];
  if (!scoped.error) {
    productIds = (scoped.data ?? []).map(
      (row: { product_id: number }) => row.product_id
    );
  } else if (isMissingUserIdColumnError(scoped.error)) {
    const fallback = await supabase.from("products").select("product_id");
    if (fallback.error) throw fallback.error;
    productIds = (fallback.data ?? []).map(
      (row: { product_id: number }) => row.product_id
    );
  } else {
    throw scoped.error;
  }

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
