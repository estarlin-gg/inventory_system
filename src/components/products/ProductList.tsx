import { Product } from "../../models/product";
import { HiOutlineShoppingBag } from "react-icons/hi";
import { EmptyState } from "../ui/DataTable";
import { ProductCard } from "./ProductCard";

interface ProductListProps {
  type: "sale" | "edit";
  data: Product[];
  emptyMessage?: string;
}

export const ProductList = ({ type, data, emptyMessage }: ProductListProps) => {
  if (data.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
        <EmptyState
          icon={<HiOutlineShoppingBag size={26} />}
          title={emptyMessage ?? "No hay productos para mostrar"}
          description={
            type === "edit"
              ? "Crea un producto para empezar a llenar tu inventario."
              : "No se encontraron productos que coincidan con tu búsqueda."
          }
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 min-[1920px]:grid-cols-4">
      {data.map((p) => (
        <ProductCard key={p.product_id} product={p} type={type} />
      ))}
    </div>
  );
};
