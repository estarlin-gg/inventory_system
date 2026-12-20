import { useParams, Link } from "react-router-dom";
import {
  HiArrowLeft,
  HiOutlineTruck,
} from "react-icons/hi";
import { BiSearch, BiPlus, BiTrash } from "react-icons/bi";
import { MdAttachMoney, MdStorage, MdDelete, MdTrendingUp } from "react-icons/md";
import { Stat } from "../components/chart/Stat";
import { Loading } from "../components/ui/Loading";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { TextInput, SelectInput } from "../components/ui/FormControls";
import {
  DataTable,
  EmptyState,
  TableBody,
  TableCell,
  TableHead,
  TableHeadCell,
  TableRow,
} from "../components/ui/DataTable";
import { useSupplierQuery, useSupplierProductsQuery } from "../queries/useSupplierQuery";
import { useInvestmentQuery } from "../queries/useInvestmentQuery";
import { useProductQuery } from "../queries/useProductQuery";
import { useHistoryQuery } from "../queries/useHistoryQuery";
import { InvestmentForm } from "../components/suppliers/InvestmentForm";
import { formatCurrency } from "../helpers/formatCurrency";
import { getPriceBreakdown } from "../helpers/productPricing";
import {
  buildSupplierCostMap,
  getSupplierUnitCost,
} from "../helpers/supplierCost";
import { useStore } from "../store/store";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { productService } from "../services/productService";
import { queryClient } from "../queries/queryClient";

export const SupplierDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const supplierId = Number(id);

  const { suppliersQuery } = useSupplierQuery();
  const { supplierProductsQuery } = useSupplierProductsQuery(supplierId);
  const { investmentsQuery, deleteInvestmentMutation } = useInvestmentQuery(supplierId);
  const { productsQuery } = useProductQuery();
  const { historyQuery } = useHistoryQuery();
  const salesFromStore = useStore((s) => s.sales);
  // Si se entra directo a la URL (o se recarga), el store todavía no tiene
  // ventas. Usamos los datos de la query para que el detalle no salga vacío.
  const sales = historyQuery.data ?? salesFromStore;
  const setLoading = useStore((s) => s.setLoading);

  const supplier = suppliersQuery.data?.find((s) => s.supplier_id === supplierId);
  const products = useMemo(() => supplierProductsQuery.data ?? [], [supplierProductsQuery.data]);
  const investments = useMemo(() => investmentsQuery.data ?? [], [investmentsQuery.data]);
  const allProducts = useMemo(() => productsQuery.data ?? [], [productsQuery.data]);

  // Investments store the real price paid per supplier/product. That is the
  // cost to use for margins, not the generic `products.cost` value.
  const supplierCosts = useMemo(
    () => buildSupplierCostMap(investments),
    [investments]
  );

  const [activeTab, setActiveTab] = useState("products");
  const [search, setSearch] = useState("");
  const [addProductId, setAddProductId] = useState<number | "">("");

  const availableProducts = useMemo(() => {
    const linkedIds = new Set(products.map((p) => p.product_id));
    return allProducts.filter((p) => !linkedIds.has(p.product_id));
  }, [allProducts, products]);

  const inventoryValue = useMemo(
    () =>
      products.reduce(
        (sum, p) =>
          sum +
          getSupplierUnitCost(
            supplierCosts,
            p.product_id,
            supplierId,
            p.cost
          ) *
            p.supplier_stock,
        0
      ),
    [products, supplierCosts, supplierId]
  );

  const totalInvested = useMemo(
    () => investments.reduce((sum, inv) => sum + inv.total_cost, 0),
    [investments]
  );

  const filteredProducts = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return products;
    return products.filter((p) => p.product_name.toLowerCase().includes(q));
  }, [products, search]);

  const supplierProductIds = useMemo(() => new Set(products.map((p) => p.product_id)), [products]);

  const supplierSales = useMemo(() => {
    return sales.filter((sale) =>
      sale.sale_products.some((sp) => supplierProductIds.has(sp.product_id))
    );
  }, [sales, supplierProductIds]);

  const allProductCostMap = useMemo(() => {
    const map = new Map<number, number>();
    allProducts.forEach((p) =>
      map.set(
        p.product_id,
        getSupplierUnitCost(supplierCosts, p.product_id, supplierId, p.cost)
      )
    );
    return map;
  }, [allProducts, supplierCosts, supplierId]);

  const stats = useMemo(() => {
    let totalInvestment = 0;
    let totalRevenue = 0;

    supplierSales.forEach((sale) => {
      sale.sale_products.forEach((sp) => {
        if (supplierProductIds.has(sp.product_id)) {
          const saleCost = sp.cost ?? 0;
          const supplierCost = allProductCostMap.get(sp.product_id) ?? 0;
          const effectiveCost = supplierCost > 0 ? supplierCost : saleCost;
          totalInvestment += effectiveCost * sp.quantity;
          totalRevenue += sp.price * sp.quantity;
        }
      });
    });

    return {
      totalInvestment,
      totalRevenue,
      totalProfit: totalRevenue - totalInvestment,
    };
  }, [supplierSales, supplierProductIds, allProductCostMap]);

  const productStats = useMemo(() => {
    const map: Record<
      number,
      { name: string; cost: number; price: number; units: number; totalRevenue: number; totalCost: number }
    > = {};

    supplierSales.forEach((sale) => {
      sale.sale_products.forEach((sp) => {
        if (supplierProductIds.has(sp.product_id)) {
          if (!map[sp.product_id]) {
            map[sp.product_id] = {
              name: sp.product_name,
              cost: allProductCostMap.get(sp.product_id) ?? 0,
              price: sp.price,
              units: 0,
              totalRevenue: 0,
              totalCost: 0,
            };
          }
          const entry = map[sp.product_id];
          const saleCost = sp.cost ?? 0;
          const supplierCost = allProductCostMap.get(sp.product_id) ?? 0;
          const effectiveCost = supplierCost > 0 ? supplierCost : saleCost;
          entry.units += sp.quantity;
          entry.totalRevenue += sp.price * sp.quantity;
          entry.totalCost += effectiveCost * sp.quantity;
        }
      });
    });

    return Object.entries(map).map(([productId, data]) => ({
      id: Number(productId),
      ...data,
      profit: data.totalRevenue - data.totalCost,
    }));
  }, [supplierSales, supplierProductIds, allProductCostMap]);

  const filteredProductStats = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return productStats;
    return productStats.filter((p) => p.name.toLowerCase().includes(q));
  }, [productStats, search]);

  const handleAddProduct = async () => {
    if (!addProductId) return;
    setLoading(true);
    try {
      await productService.addProductToSupplier(Number(addProductId), supplierId);
      await queryClient.invalidateQueries({ queryKey: ["supplierProducts", supplierId] });
      await queryClient.refetchQueries({ queryKey: ["supplierProducts", supplierId] });
      await queryClient.invalidateQueries({ queryKey: ["productSupplierPairs"] });
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      setAddProductId("");
      toast.success("Producto agregado al proveedor");
    } catch {
      toast.error("Error al agregar producto");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveProduct = (productId: number, productName: string) => {
    Swal.fire({
      title: `¿Quitar "${productName}" de este proveedor?`,
      text: "El producto no se elimina, solo se desvincula.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, quitar",
      cancelButtonText: "Cancelar",
    }).then(async (result) => {
      if (result.isConfirmed) {
        setLoading(true);
        try {
          await productService.removeProductFromSupplier(productId, supplierId);
          await queryClient.invalidateQueries({ queryKey: ["supplierProducts", supplierId] });
          await queryClient.refetchQueries({ queryKey: ["supplierProducts", supplierId] });
          await queryClient.invalidateQueries({ queryKey: ["productSupplierPairs"] });
          await queryClient.invalidateQueries({ queryKey: ["investments", supplierId] });
          await queryClient.invalidateQueries({ queryKey: ["products"] });
          toast.success("Producto removido del proveedor");
        } catch {
          toast.error("Error al remover producto");
        } finally {
          setLoading(false);
        }
      }
    });
  };

  if (
    suppliersQuery.isLoading ||
    supplierProductsQuery.isLoading ||
    historyQuery.isLoading
  ) {
    return <Loading />;
  }

  if (!supplier) {
    return (
      <section className="space-y-6">
        <Link to="../">
          <Button variant="outline" size="sm">
            <HiArrowLeft size={16} />
            Volver
          </Button>
        </Link>
        <div className="rounded-lg border border-dashed border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
          <EmptyState
            icon={<HiOutlineTruck size={26} />}
            title="Proveedor no encontrado"
            description="El proveedor que buscas no existe o fue eliminado."
          />
        </div>
      </section>
    );
  }

  const tabs = [
    { value: "products", label: `Productos (${products.length})` },
    { value: "sales", label: "Análisis de ventas" },
    { value: "investments", label: `Inversiones (${investments.length})` },
  ];

  return (
    <section className="space-y-6">
      <PageHeader
        title={supplier.name}
        actions={
          <Link to="../">
            <Button variant="outline" size="sm">
              <HiArrowLeft size={16} />
              Volver
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          title="Invertido (inventario)"
          data={formatCurrency(inventoryValue)}
          icon={MdStorage}
        />
        <Stat
          title="Invertido (historial)"
          data={formatCurrency(totalInvested)}
          icon={MdAttachMoney}
        />
        <Stat
          title="Ingresos (ventas)"
          data={formatCurrency(stats.totalRevenue)}
          icon={MdTrendingUp}
        />
        <Stat
          title="Ganancia (ventas)"
          data={formatCurrency(stats.totalProfit)}
          icon={MdTrendingUp}
        />
      </div>

      <div className="border-b border-gray-200 dark:border-gray-700">
        <div
          role="tablist"
          aria-label="Secciones del proveedor"
          className="flex flex-wrap gap-1"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.value;

            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                id={`supplier-tab-${tab.value}`}
                aria-selected={isActive}
                aria-controls={`supplier-panel-${tab.value}`}
                onClick={() => setActiveTab(tab.value)}
                className={`-mb-px shrink-0 cursor-pointer whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? "border-blue-600 text-blue-700 dark:border-blue-400 dark:text-blue-300"
                    : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:border-gray-600 dark:hover:text-gray-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        id={`supplier-panel-${activeTab}`}
        aria-labelledby={`supplier-tab-${activeTab}`}
      >

      {activeTab === "products" && (
        <div className="space-y-4">
          <div className="max-w-xl">
            <TextInput
              type="search"
              placeholder="Buscar producto..."
              icon={<BiSearch />}
              aria-label="Buscar productos"
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
              <EmptyState
                icon={<HiOutlineTruck size={26} />}
                title={
                  search
                    ? "No se encontraron productos"
                    : "Este proveedor no tiene productos vinculados"
                }
                description={
                  search
                    ? "Prueba con otro término de búsqueda."
                    : "Vincula productos desde la pestaña de inversiones."
                }
              />
            </div>
          ) : (
            <DataTable>
              <TableHead>
                <TableRow>
                  <TableHeadCell>Producto</TableHeadCell>
                  <TableHeadCell>Costo</TableHeadCell>
                  <TableHeadCell className="hidden sm:table-cell">
                    Precio venta
                  </TableHeadCell>
                  <TableHeadCell className="hidden md:table-cell">
                    Margen unit.
                  </TableHeadCell>
                  <TableHeadCell>Stock</TableHeadCell>
                  <TableHeadCell className="hidden md:table-cell">
                    Inversión
                  </TableHeadCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredProducts.map((p) => {
                  const unitCost = getSupplierUnitCost(
                    supplierCosts,
                    p.product_id,
                    supplierId,
                    p.cost
                  );
                  const breakdown = getPriceBreakdown(p, unitCost);

                  return (
                    <TableRow key={p.product_id}>
                      <TableCell className="font-semibold text-gray-900 dark:text-gray-100">
                        {p.product_name}
                      </TableCell>
                      <TableCell>{formatCurrency(breakdown.unitCost)}</TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {formatCurrency(breakdown.unitPrice)}
                      </TableCell>
                      <TableCell
                        className={`hidden font-semibold md:table-cell ${
                          breakdown.margin >= 0
                            ? "text-emerald-600 dark:text-emerald-300"
                            : "text-rose-600 dark:text-rose-300"
                        }`}
                      >
                        {formatCurrency(breakdown.margin)}
                        <span className="ml-1 text-xs font-normal">
                          ({breakdown.marginPct.toFixed(1)}%)
                        </span>
                      </TableCell>
                      <TableCell>
                        {p.stock}
                        <span className="ml-1 text-xs text-gray-400 dark:text-gray-500">
                          ({p.supplier_stock} prov.)
                        </span>
                      </TableCell>
                      <TableCell className="hidden font-semibold md:table-cell">
                        {formatCurrency(breakdown.unitCost * p.supplier_stock)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </DataTable>
          )}
        </div>
      )}

      {activeTab === "sales" && (
        <div>
          {filteredProductStats.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
              <EmptyState
                icon={<MdTrendingUp size={26} />}
                title={
                  search
                    ? "No se encontraron productos"
                    : "No hay datos de ventas para este proveedor"
                }
                description="Las ventas de los productos vinculados aparecerán aquí."
              />
            </div>
          ) : (
            <DataTable>
              <TableHead>
                <TableRow>
                  <TableHeadCell>Producto</TableHeadCell>
                  <TableHeadCell>Unidades vendidas</TableHeadCell>
                  <TableHeadCell className="hidden sm:table-cell">
                    Inversión
                  </TableHeadCell>
                  <TableHeadCell>Ingresos</TableHeadCell>
                  <TableHeadCell>Ganancia</TableHeadCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredProductStats.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-semibold text-gray-900 dark:text-gray-100">
                      {p.name}
                    </TableCell>
                    <TableCell>{p.units}</TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {formatCurrency(p.totalCost)}
                    </TableCell>
                    <TableCell>{formatCurrency(p.totalRevenue)}</TableCell>
                    <TableCell
                      className={`font-semibold ${
                        p.profit >= 0
                          ? "text-emerald-600 dark:text-emerald-300"
                          : "text-rose-600 dark:text-rose-300"
                      }`}
                    >
                      {formatCurrency(p.profit)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </DataTable>
          )}
        </div>
      )}

      {activeTab === "investments" && (
        <div className="space-y-6">
          <div>
            <h3 className="mb-3 text-lg font-semibold text-gray-900 dark:text-gray-100">
              Vincular productos al proveedor
            </h3>
            <div className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-gray-50 p-4 sm:flex-row sm:items-end dark:border-gray-700 dark:bg-gray-800">
              <SelectInput
                value={addProductId}
                onChange={(e) => {
                  const val = e.target.value;
                  setAddProductId(val === "" ? "" : Number(val));
                }}
                containerClassName="flex-1"
                aria-label="Producto para vincular"
              >
                <option value="">Seleccionar producto para vincular...</option>
                {availableProducts.map((p) => (
                  <option key={p.product_id} value={p.product_id}>
                    {p.product_name}
                  </option>
                ))}
              </SelectInput>
              <Button
                variant="success"
                size="sm"
                onClick={handleAddProduct}
                disabled={!addProductId}
              >
                <BiPlus size={16} />
                Vincular
              </Button>
            </div>
            {products.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {products.map((p) => (
                  <span
                    key={p.product_id}
                    className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-3 py-1 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                  >
                    {p.product_name}
                    <button
                      type="button"
                      onClick={() => handleRemoveProduct(p.product_id, p.product_name)}
                      className="ml-1 text-rose-500 transition hover:text-rose-700 dark:hover:text-rose-400"
                      aria-label={`Quitar ${p.product_name}`}
                    >
                      <BiTrash size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <InvestmentForm supplierId={supplierId} />

          <div>
            <h3 className="mb-3 text-lg font-semibold text-gray-900 dark:text-gray-100">
              Registro de inversiones
            </h3>

            {investments.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                <EmptyState
                  icon={<MdAttachMoney size={26} />}
                  title="No hay inversiones registradas"
                  description="Registra tu primera inversión para este proveedor."
                />
              </div>
            ) : (
              <DataTable>
                <TableHead>
                  <TableRow>
                    <TableHeadCell>Fecha</TableHeadCell>
                    <TableHeadCell>Producto</TableHeadCell>
                    <TableHeadCell>Cantidad</TableHeadCell>
                    <TableHeadCell className="hidden sm:table-cell">
                      Costo unit.
                    </TableHeadCell>
                    <TableHeadCell>Total</TableHeadCell>
                    <TableHeadCell className="hidden md:table-cell">Nota</TableHeadCell>
                    <TableHeadCell className="text-right">
                      <span className="sr-only">Acciones</span>
                    </TableHeadCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {investments.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell className="whitespace-nowrap">
                        {format(new Date(inv.created_at), "dd MMM yyyy HH:mm", { locale: es })}
                      </TableCell>
                      <TableCell className="font-semibold text-gray-900 dark:text-gray-100">
                        {inv.product_name}
                      </TableCell>
                      <TableCell>{inv.quantity}</TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {formatCurrency(inv.unit_cost)}
                      </TableCell>
                      <TableCell className="font-semibold">
                        {formatCurrency(inv.total_cost)}
                      </TableCell>
                      <TableCell className="hidden max-w-[150px] truncate text-sm text-gray-500 md:table-cell dark:text-gray-400">
                        {inv.note || "-"}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end">
                          <Button
                            size="icon"
                            variant="danger"
                            aria-label="Eliminar inversión"
                            title="Eliminar inversión"
                            onClick={() => {
                              Swal.fire({
                                title: "¿Eliminar inversión?",
                                icon: "warning",
                                showCancelButton: true,
                                confirmButtonText: "Sí, eliminar",
                                cancelButtonText: "Cancelar",
                              }).then((result) => {
                                if (result.isConfirmed) {
                                  setLoading(true);
                                  deleteInvestmentMutation.mutate(inv.id, {
                                    onSettled: () => setLoading(false),
                                    onSuccess: () => Swal.fire("Eliminado", "", "success"),
                                  });
                                }
                              });
                            }}
                          >
                            <MdDelete size={14} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </DataTable>
            )}

            <div className="mt-4 flex justify-end rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">
              <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Total invertido: {formatCurrency(totalInvested)}
              </span>
            </div>
          </div>
        </div>
      )}
      </div>
    </section>
  );
};
