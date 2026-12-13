import { useMemo, useState } from "react";
import {
  HiChevronDown,
  HiChevronUp,
  HiOutlineShoppingCart,
} from "react-icons/hi";
import { BiTrash } from "react-icons/bi";
import { useStore } from "../../store/store";
import { ShoppingItem } from "./ShoppingItem";
import { formatCurrency } from "../../helpers/formatCurrency";
import { useSaleActions } from "../../actions/sale-actions";
import { Button } from "../ui/Button";
import { TextInput } from "../ui/FormControls";

export const ShoopList = () => {
  const shoppingList = useStore((state) => state.shoppingList);
  const saleDetail = useStore((state) => state.saleDetail);
  const handleCustomer = useStore((state) => state.handleCustomer);
  const clearShoppingList = useStore((state) => state.clearShoppingList);
  const { handleCreateSale } = useSaleActions();
  const [isOpen, setIsOpen] = useState(true);

  const totalPay = useMemo(
    () => shoppingList.reduce((acc, t) => acc + t.final_price, 0),
    [shoppingList]
  );

  const totalUnits = useMemo(
    () => shoppingList.reduce((acc, t) => acc + t.quantity, 0),
    [shoppingList]
  );

  if (shoppingList.length === 0) return null;

  return (
    <div className="fixed inset-x-4 bottom-4 z-40 sm:inset-x-auto sm:bottom-6 sm:right-6">
      <div className="ml-auto flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl shadow-gray-900/10 sm:w-[22rem] dark:border-gray-700 dark:bg-gray-800 dark:shadow-black/40">
        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          className="flex shrink-0 items-center gap-3 px-3.5 py-3 text-left transition hover:bg-gray-50 dark:hover:bg-gray-700/50"
        >
          <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
            <HiOutlineShoppingCart size={19} />
            <span className="absolute -right-1.5 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white">
              {shoppingList.length}
            </span>
          </span>

          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-gray-900 dark:text-white">
              Lista de venta
            </span>
            <span className="block text-xs text-gray-500 dark:text-gray-400">
              {totalUnits} {totalUnits === 1 ? "unidad" : "unidades"}
            </span>
          </span>

          <span className="shrink-0 text-right">
            <span className="block text-sm font-bold text-gray-900 dark:text-white">
              {formatCurrency(totalPay)}
            </span>
            <span className="mt-0.5 flex justify-end text-gray-400 dark:text-gray-500">
              {isOpen ? <HiChevronDown size={16} /> : <HiChevronUp size={16} />}
            </span>
          </span>
        </button>

        {isOpen && (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto border-t border-gray-200 p-3 dark:border-gray-700">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
                  Productos
                </span>
                <button
                  type="button"
                  onClick={clearShoppingList}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-gray-400 transition hover:bg-rose-50 hover:text-rose-600 dark:text-gray-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                >
                  <BiTrash size={12} />
                  Vaciar
                </button>
              </div>

              <div className="space-y-2.5">
                {shoppingList.map((p) => (
                  <ShoppingItem key={p.product_id} product={p} />
                ))}
              </div>
            </div>

            <div className="shrink-0 space-y-3 border-t border-gray-200 p-3 dark:border-gray-700">
              <TextInput
                label="Cliente"
                placeholder="Nombre del cliente"
                value={saleDetail.customer_name}
                onChange={(e) => handleCustomer(e.target.value)}
              />

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Total a pagar
                </span>
                <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
                  {formatCurrency(totalPay)}
                </span>
              </div>

              <Button
                size="lg"
                fullWidth
                disabled={shoppingList.length === 0}
                onClick={() => handleCreateSale(saleDetail)}
              >
                Registrar pago
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
