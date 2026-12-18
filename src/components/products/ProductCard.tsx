import { FaCartArrowDown, FaEdit, FaEraser, FaEye } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { useStore } from "../../store/store";

import { SalesProduct } from "../../models/sale";
import { Product } from "../../models/product";
import { useProductActions } from "../../actions/product-actions";
import { formatCurrency } from "../../helpers/formatCurrency";
import { getEffectiveUnitPrice } from "../../helpers/productPricing";
import { Button } from "../ui/Button";

export interface ProductSupplierBreakdown {
  supplier_id: number;
  supplier_name: string;
  stock: number;
}

interface ProductCardProps {
  product: Product | SalesProduct;
  type: "sale" | "edit";
  supplierBreakdown?: ProductSupplierBreakdown[];
}

const getStockTone = (stock: number) => {
  if (stock <= 0) {
    return "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300";
  }
  if (stock <= 5) {
    return "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300";
  }
  return "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300";
};

export const ProductCard = ({ product, type, supplierBreakdown = [] }: ProductCardProps) => {
  const addShopList = useStore((s) => s.addShoppinList);
  const { handleDeleteProduct } = useProductActions();
  const navigate = useNavigate();

  const initial = product.product_name.trim().charAt(0).toUpperCase() || "P";
  const unitPrice = getEffectiveUnitPrice(product);
  const hasDiscount = (product.discount ?? 0) > 0;
  const stockTone = getStockTone(product.stock);
  const visibleBreakdown = supplierBreakdown.filter((entry) => entry.stock > 0);
  const unassignedStock = Math.max(
    0,
    product.stock - visibleBreakdown.reduce((sum, entry) => sum + entry.stock, 0)
  );

  const handleView = () => {
    Swal.fire({
      title: product.product_name,
      html: `
        <div style="text-align:left;font-size:14px;line-height:1.6">
          <p><strong>Precio:</strong> ${formatCurrency(unitPrice)}</p>
          <p><strong>Stock:</strong> ${product.stock} unidades</p>
          <p><strong>Descripción:</strong> ${product.description || "Sin descripción"}</p>
        </div>
      `,
      icon: "info",
      confirmButtonText: "Cerrar",
    });
  };

  return (
    <article className="flex h-full flex-col rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600">
      <div className="flex items-start gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-blue-600 text-base font-bold text-white">
          {initial}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 text-base font-bold leading-snug text-gray-900 dark:text-white">
              {product.product_name}
            </h3>
            {hasDiscount && (
              <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                -{product.discount}%
              </span>
            )}
          </div>

          <span
            className={`mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${stockTone}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {product.stock > 0
              ? `${product.stock} disponibles`
              : "Sin stock"}
          </span>
        </div>
      </div>

      {product.description && (
        <p className="mt-3 line-clamp-2 text-sm text-gray-500 dark:text-gray-400">
          {product.description}
        </p>
      )}

      {visibleBreakdown.length > 0 && (
        <div className="mt-3 rounded-md border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900/40">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Stock by supplier
          </p>
          <div className="mt-2 space-y-1.5">
            {visibleBreakdown.map((entry) => (
              <div
                key={entry.supplier_id}
                className="flex items-center justify-between gap-3 text-xs"
              >
                <span className="min-w-0 truncate text-gray-600 dark:text-gray-300">
                  {entry.supplier_name}
                </span>
                <span className="shrink-0 font-semibold text-gray-900 dark:text-white">
                  {entry.stock}
                </span>
              </div>
            ))}
            {unassignedStock > 0 && (
              <div className="flex items-center justify-between gap-3 border-t border-dashed border-gray-200 pt-1.5 text-xs dark:border-gray-700">
                <span className="text-gray-500 dark:text-gray-400">Unassigned</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {unassignedStock}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-baseline gap-2 border-t border-gray-200 pt-4 dark:border-gray-700">
        <p className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
          {formatCurrency(unitPrice)}
        </p>
        {hasDiscount && (
          <p className="text-sm font-medium text-gray-400 line-through dark:text-gray-500">
            {formatCurrency(product.price)}
          </p>
        )}
      </div>

      {type === "sale" ? (
        <div className="mt-4 flex gap-2">
          <Button
            variant="success"
            className="flex-1"
            disabled={product.stock <= 0}
            onClick={() => addShopList({ ...product, quantity: 1 })}
          >
            <FaCartArrowDown size={16} />
            {product.stock <= 0 ? "Sin stock" : "Agregar"}
          </Button>
          <Button
            variant="outline"
            onClick={handleView}
            aria-label="Ver detalles del producto"
          >
            <FaEye size={16} />
          </Button>
        </div>
      ) : (
        <div className="mt-4 flex gap-2">
          <Button
            variant="warning"
            className="flex-1"
            onClick={() => navigate(`${product.product_id}/edit`)}
          >
            <FaEdit size={15} />
            Editar
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              Swal.fire({
                title: "¿Eliminar este producto?",
                text: "Esta acción no se puede deshacer.",
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#f43f5e",
                cancelButtonColor: "#64748b",
                confirmButtonText: "Sí, eliminar",
                cancelButtonText: "Cancelar",
              }).then((result) => {
                if (result.isConfirmed) {
                  handleDeleteProduct(product.product_id);
                }
              });
            }}
            aria-label="Eliminar producto"
          >
            <FaEraser size={15} />
          </Button>
        </div>
      )}
    </article>
  );
};
