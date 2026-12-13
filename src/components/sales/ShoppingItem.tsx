import { BiMinus, BiPlus, BiTrash } from "react-icons/bi";
import { useStore } from "../../store/store";
import { SalesProduct } from "../../models/sale";
import { formatCurrency } from "../../helpers/formatCurrency";
import { getEffectiveUnitPrice } from "../../helpers/productPricing";

interface ShoppingItemProps {
  product: SalesProduct;
}

export const ShoppingItem = ({ product }: ShoppingItemProps) => {
  const removeProduct = useStore((state) => state.removeProduct);
  const decreaseQuantity = useStore((s) => s.decreaseQuantity);
  const addToShop = useStore((state) => state.addShoppinList);
  const products = useStore((s) => s.products);

  const actualProduct = products.find(
    (p) => p.product_id === product.product_id
  );
  const availableStock = actualProduct?.stock ?? 0;
  const canIncrease = product.quantity < availableStock;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-800/60">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-sm font-semibold capitalize text-gray-800 dark:text-gray-100">
            {product.product_name}
          </h3>
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            {formatCurrency(getEffectiveUnitPrice(product))} c/u
          </p>
        </div>

        <button
          type="button"
          onClick={() => removeProduct(product.product_id)}
          aria-label={`Quitar ${product.product_name}`}
          className="shrink-0 rounded-lg p-1.5 text-gray-400 transition hover:bg-rose-50 hover:text-rose-600 dark:text-gray-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
        >
          <BiTrash size={15} />
        </button>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 p-0.5 dark:border-gray-700 dark:bg-gray-800">
          <button
            type="button"
            onClick={() => decreaseQuantity(product.product_id)}
            aria-label="Disminuir cantidad"
            className="grid h-7 w-7 place-items-center rounded-full text-gray-600 transition hover:bg-white hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
          >
            <BiMinus size={14} />
          </button>

          <span className="w-7 text-center text-xs font-bold text-gray-800 dark:text-gray-100">
            {product.quantity}
          </span>

          <button
            type="button"
            disabled={!canIncrease}
            onClick={() => addToShop({ ...product })}
            aria-label="Aumentar cantidad"
            className="grid h-7 w-7 place-items-center rounded-full text-gray-600 transition hover:bg-white hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-40 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
          >
            <BiPlus size={14} />
          </button>
        </div>

        <span className="text-sm font-bold text-gray-900 dark:text-white">
          {formatCurrency(product.final_price)}
        </span>
      </div>
    </div>
  );
};
