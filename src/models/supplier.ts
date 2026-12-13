import { z } from "zod";

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .email("El email no es válido")
  .optional()
  .or(z.literal(""));

export const supplierCreateSchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio"),
  phone: z.string().trim().optional(),
  email: emailField,
  address: z.string().trim().optional(),
});

export const supplierSchema = supplierCreateSchema.extend({
  supplier_id: z.number().int().positive(),
  user_id: z.string().uuid().optional(),
  created_at: z.coerce.date(),
});

export type Supplier = z.infer<typeof supplierSchema>;
export type SupplierCreate = z.infer<typeof supplierCreateSchema>;
