import { useMemo, useState } from "react";
import { HiOutlineEye } from "react-icons/hi";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import { BiReceipt } from "react-icons/bi";
import { Sale } from "../../models/sale";
import { SaleDetail } from "./SaleDetail";
import { useStore } from "../../store/store";
import { formatCurrency } from "../../helpers/formatCurrency";
import { InvoiceButton } from "../Invoices/InvoiceButton ";

interface SalesTableProps {
  sales: Sale[];
  showId?: boolean;
  showButtons?: "details" | "both";
  pagination?: boolean;
}

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const getDateParts = (value: Date | string) => {
  const date = value instanceof Date ? value : new Date(value);

  return {
    date: date.toLocaleDateString("es-DO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    time: date.toLocaleTimeString("es-DO", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
};

const getVisiblePages = (currentPage: number, totalPages: number) => {
  const pages: number[] = [];
  const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);

  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  return pages;
};

export const SalesTable = ({
  sales = [],
  showId = false,
  showButtons = "details",
  pagination,
}: SalesTableProps) => {
  const saleDetailModal = useStore((s) => s.saleDetailModal);
  const setDetailModal = useStore((s) => s.setDetailModal);
  const setSaleDetail = useStore((s) => s.setSaleDetail);

  const itemsPerPage = 10;
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(sales.length / itemsPerPage));

  const currentSales = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return sales.slice(start, end);
  }, [sales, currentPage]);

  const onPageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
      {sales.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-lg bg-blue-50 text-blue-500 dark:bg-blue-900 dark:text-blue-300">
            <BiReceipt size={28} />
          </div>
          <div>
            <p className="font-semibold text-gray-700 dark:text-gray-200">
              No hay ventas para mostrar
            </p>
            <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">
              Las ventas que registres aparecerán aquí.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-500">
                <tr>
                  {showId && <th className="px-4 py-3.5">ID</th>}
                  <th className="px-4 py-3.5">Cliente</th>
                  <th className="hidden px-4 py-3.5 sm:table-cell">Fecha</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="hidden px-4 py-3.5 md:table-cell">Estado</th>
                  <th className="px-4 py-3.5 text-right">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {currentSales.map((sale, idx) => {
                  const { date, time } = getDateParts(sale.created_at);

                  return (
                    <tr
                      key={sale.id ?? idx}
                      className="group transition-colors hover:bg-blue-50 dark:hover:bg-gray-700"
                    >
                      {showId && (
                        <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-gray-500 dark:text-gray-400">
                          #{sale.id}
                        </td>
                      )}

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-50 text-xs font-bold text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                            {getInitials(sale.customer_name || "Cliente") || "C"}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-gray-800 dark:text-gray-100">
                              {sale.customer_name}
                            </p>
                            <p className="text-[11px] text-gray-400 dark:text-gray-500 sm:hidden">
                              {date} · {time}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="hidden whitespace-nowrap px-4 py-3.5 sm:table-cell">
                        <p className="font-medium text-gray-700 dark:text-gray-200">
                          {date}
                        </p>
                        <p className="text-[11px] text-gray-400 dark:text-gray-500">
                          {time}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 font-bold text-gray-900 dark:text-white">
                        {formatCurrency(sale.total_pay)}
                      </td>

                      <td className="hidden whitespace-nowrap px-4 py-3.5 md:table-cell">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Completada
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          {showButtons === "both" && <InvoiceButton sale={sale} />}
                          <button
                            type="button"
                            title="Ver detalles"
                            onClick={() => setSaleDetail(sale)}
                            className="grid h-9 w-9 place-items-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 dark:border-gray-700 dark:text-gray-400 dark:hover:border-blue-500 dark:hover:bg-blue-500 dark:hover:text-blue-300"
                          >
                            <HiOutlineEye size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {pagination && totalPages > 1 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row dark:border-gray-700">
              <p className="text-xs text-gray-400 dark:text-gray-500">
                Página {currentPage} de {totalPages} · {sales.length} ventas
              </p>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onPageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700"
                >
                  <HiChevronLeft />
                </button>

                {getVisiblePages(currentPage, totalPages).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => onPageChange(page)}
                    className={`h-8 min-w-8 rounded-lg px-2 text-xs font-semibold transition ${
                      page === currentPage
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => onPageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700"
                >
                  <HiChevronRight />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <SaleDetail openModal={saleDetailModal} setOpenModal={setDetailModal} />
    </div>
  );
};
