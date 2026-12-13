import { z } from "zod";

const numberField = (label: string) =>
  z.number({ error: `${label} debe ser un número válido` });

export const productCreateSchema = z.object({
  product_name: z.string().trim().min(1, "El nombre es obligatorio"),
  description: z.string().trim().optional(),
  price: numberField("El precio").nonnegative({
    message: "El precio no puede ser negativo",
  }),
  cost: numberField("El costo").nonnegative({
    message: "El costo no puede ser negativo",
  }),
  stock: numberField("El stock")
    .int({ message: "El stock debe ser un número entero" })
    .nonnegative({ message: "El stock no puede ser negativo" }),
  discount: numberField("El descuento")
    .min(0, { message: "El descuento no puede ser negativo" })
    .max(100, { message: "El descuento no puede superar 100%" })
    .optional(),
});

export const productSchema = productCreateSchema.extend({
  product_id: z.number().int().positive(),
  user_id: z.string().uuid().optional(),
  final_price: z.number().nonnegative(),
});

export type Product = z.infer<typeof productSchema>;
export type ProductCreate = z.infer<typeof productCreateSchema>;

export interface ProductSupplierPair {
  product_id: number;
  supplier_id: number;
  stock: number;
}
