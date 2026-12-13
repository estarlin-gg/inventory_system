import {
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
} from "@material-tailwind/react";
import { HiOutlineX } from "react-icons/hi";
import { BiCalendar, BiReceipt, BiUser } from "react-icons/bi";
import { useStore } from "../../store/store";
import { formatCurrency } from "../../helpers/formatCurrency";

interface SaleDetailProps {
  openModal: boolean;
  setOpenModal: () => void;
}

export const SaleDetail = ({ openModal, setOpenModal }: SaleDetailProps) => {
  const saleDetail = useStore((s) => s.saleDetail);

  const saleDate =
    saleDetail.created_at instanceof Date
      ? saleDetail.created_at
      : new Date(saleDetail.created_at);

  const units = saleDetail.sale_products.reduce(
    (acc, product) => acc + product.quantity,
    0
  );

  return (
    <Dialog
      open={openModal}
      handler={setOpenModal}
      size="md"
      className="max-h-[90vh] overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800"
    >
      <DialogHeader className="flex items-center justify-between gap-4 border-b border-gray-200 px-5 py-4 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900 dark:text-blue-300">
            <BiReceipt size={22} />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white">
              Detalle de venta
            </h2>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              Factura #{saleDetail.id ?? "—"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={setOpenModal}
          aria-label="Cerrar"
          className="grid h-9 w-9 place-items-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-700 dark:hover:text-white"
        >
          <HiOutlineX size={20} />
        </button>
      </DialogHeader>

      <DialogBody className="max-h-[65vh] overflow-y-auto px-5 py-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              <BiUser size={14} /> Cliente
            </div>
            <p className="mt-1 truncate font-semibold capitalize text-gray-800 dark:text-gray-100">
              {saleDetail.customer_name || "Cliente general"}
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              <BiCalendar size={14} /> Fecha
            </div>
            <p className="mt-1 font-semibold text-gray-800 dark:text-gray-100">
              {saleDate.toLocaleDateString("es-DO", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              {saleDate.toLocaleTimeString("es-DO", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              Productos
            </h3>
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:bg-blue-900 dark:text-blue-300">
              {units} {units === 1 ? "unidad" : "unidades"}
            </span>
          </div>

          <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:bg-gray-800 dark:text-gray-500">
                <tr>
                  <th className="px-3 py-2.5">Producto</th>
                  <th className="px-3 py-2.5 text-right">Precio</th>
                  <th className="px-3 py-2.5 text-center">Cant.</th>
                  <th className="px-3 py-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {saleDetail.sale_products.map((product, idx) => (
                  <tr key={`${product.product_id}-${idx}`}>
                    <td className="px-3 py-2.5 font-medium text-gray-800 dark:text-gray-100">
                      {product.product_name}
                    </td>
                    <td className="px-3 py-2.5 text-right text-gray-500 dark:text-gray-400">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-3 py-2.5 text-center text-gray-500 dark:text-gray-400">
                      {product.quantity}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-gray-800 dark:text-gray-100">
                      {formatCurrency(product.price * product.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </DialogBody>

      <DialogFooter className="flex items-center justify-between gap-3 border-t border-gray-200 px-5 py-4 dark:border-gray-700">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
            Total pagado
          </p>
          <p className="text-xl font-bold text-blue-700 dark:text-blue-300">
            {formatCurrency(saleDetail.total_pay)}
          </p>
        </div>

        <button
          type="button"
          onClick={setOpenModal}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          Cerrar
        </button>
      </DialogFooter>
    </Dialog>
  );
};
