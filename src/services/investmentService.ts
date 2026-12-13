import { supabase } from "../lib/supabase";
import { Investment, InvestmentCreate } from "../models/investment";

const getCurrentUserId = async (): Promise<string> => {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) throw new Error("No hay usuario autenticado");
  return user.id;
};

const getInvestmentsBySupplier = async (supplierId: number): Promise<Investment[]> => {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("investments")
    .select("*, products(product_name)")
    .eq("supplier_id", supplierId)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row: Record<string, unknown>) => ({
    ...row,
    product_name: (row.products as { product_name: string } | null)?.product_name ?? "",
  })) as Investment[];
};

const getAllInvestments = async (): Promise<Investment[]> => {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("investments")
    .select("*, products(product_name)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row: Record<string, unknown>) => ({
    ...row,
    product_name: (row.products as { product_name: string } | null)?.product_name ?? "",
  })) as Investment[];
};

/**
 * La inversión y el aumento de stock (producto + proveedor) se ejecutan en una
 * sola transacción de Postgres mediante `register_investment`. Así no quedan
 * inversiones sin stock ni stock sin inversión si algo falla a mitad de camino.
 */
const createInvestment = async (inv: InvestmentCreate): Promise<Investment> => {
  const { data, error } = await supabase.rpc("register_investment", {
    p_supplier_id: inv.supplier_id,
    p_product_id: inv.product_id,
    p_quantity: inv.quantity,
    p_unit_cost: inv.unit_cost,
    p_note: inv.note ?? null,
  });
  if (error) throw error;

  const row = (Array.isArray(data) ? data[0] : data) as
    | Record<string, unknown>
    | null;
  if (!row) throw new Error("No se pudo registrar la inversión");

  return {
    ...row,
    product_name: (row.product_name as string | undefined) ?? "",
  } as unknown as Investment;
};

/**
 * Igual que al crear: la eliminación de la inversión y el descuento de stock
 * se hacen de forma atómica en `delete_investment`.
 */
const deleteInvestment = async (id: number): Promise<void> => {
  const { error } = await supabase.rpc("delete_investment", {
    p_investment_id: id,
  });
  if (error) throw error;
};

export const investmentService = {
  getInvestmentsBySupplier,
  getAllInvestments,
  createInvestment,
  deleteInvestment,
};
