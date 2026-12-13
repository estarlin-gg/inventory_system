import { supabase } from "../lib/supabase";
import { getEffectiveUnitPrice } from "../helpers/productPricing";
import { Supplier, SupplierCreate } from "../models/supplier";
import { Product } from "../models/product";

type ProductWithSupplierStock = Product & { supplier_stock: number };

const getCurrentUserId = async (): Promise<string> => {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) throw new Error("No hay usuario autenticado");
  return user.id;
};

const cleanText = (value?: string | null): string | null => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

const cleanEmail = (value?: string | null): string | null => {
  const email = cleanText(value);
  return email ? email.toLowerCase() : null;
};

const getSuppliers = async (): Promise<Supplier[]> => {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("suppliers")
    .select("*")
    .eq("user_id", userId)
    .order("name");
  if (error) throw error;
  return data as Supplier[];
};

const getSupplier = async (id: number): Promise<Supplier> => {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("suppliers")
    .select("*")
    .eq("supplier_id", id)
    .eq("user_id", userId)
    .single();
  if (error) throw error;
  return data as Supplier;
};

const getSupplierProducts = async (id: number): Promise<ProductWithSupplierStock[]> => {
  const userId = await getCurrentUserId();

  const { data: supplier, error: supplierError } = await supabase
    .from("suppliers")
    .select("supplier_id")
    .eq("supplier_id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (supplierError) throw supplierError;
  if (!supplier) throw new Error("Proveedor no encontrado");

  const { data, error } = await supabase
    .from("product_suppliers")
    .select("stock, products(*)")
    .eq("supplier_id", id);
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[])
    .map((row) => {
      const product = row.products as Product | null;
      if (!product || product.user_id !== userId) return null;
      const supplierStock = Number(row.stock ?? 0);
      return {
        ...product,
        final_price: getEffectiveUnitPrice(product),
        supplier_stock: supplierStock,
      };
    })
    .filter(Boolean) as ProductWithSupplierStock[];
};

const createSupplier = async (s: SupplierCreate): Promise<Supplier> => {
  const userId = await getCurrentUserId();
  const payload = {
    name: s.name.trim(),
    phone: cleanText(s.phone),
    email: cleanEmail(s.email),
    address: cleanText(s.address),
    user_id: userId,
  };

  const { data, error } = await supabase
    .from("suppliers")
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data as Supplier;
};

const updateSupplier = async (
  id: number,
  s: Partial<SupplierCreate>
): Promise<Supplier> => {
  const userId = await getCurrentUserId();
  const payload: Record<string, unknown> = {};

  if (s.name !== undefined) payload.name = s.name.trim();
  if (s.phone !== undefined) payload.phone = cleanText(s.phone);
  if (s.email !== undefined) payload.email = cleanEmail(s.email);
  if (s.address !== undefined) payload.address = cleanText(s.address);

  const { data, error } = await supabase
    .from("suppliers")
    .update(payload)
    .eq("supplier_id", id)
    .eq("user_id", userId)
    .select()
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Proveedor no encontrado");
  return data as Supplier;
};

const deleteSupplier = async (id: number): Promise<void> => {
  const userId = await getCurrentUserId();

  const { data: supplier, error: supplierError } = await supabase
    .from("suppliers")
    .select("supplier_id")
    .eq("supplier_id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (supplierError) throw supplierError;
  if (!supplier) throw new Error("Proveedor no encontrado");

  // Limpiar vínculos e inversiones del proveedor antes de eliminarlo.
  const { error: linkError } = await supabase
    .from("product_suppliers")
    .delete()
    .eq("supplier_id", id);
  if (linkError) throw linkError;

  const { error: investmentError } = await supabase
    .from("investments")
    .delete()
    .eq("supplier_id", id)
    .eq("user_id", userId);
  if (investmentError) throw investmentError;

  const { error } = await supabase
    .from("suppliers")
    .delete()
    .eq("supplier_id", id)
    .eq("user_id", userId);
  if (error) throw error;
};

export const supplierService = {
  getSuppliers,
  getSupplier,
  getSupplierProducts,
  createSupplier,
  updateSupplier,
  deleteSupplier,
};
