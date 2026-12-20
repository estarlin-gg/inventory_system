import { useSaleQuery } from "../queries/useSaleQuery";
import { useStore } from "../store/store";
import Swal from "sweetalert2";
import { queryClient } from "../queries/queryClient";
import { Sale } from "../models/sale";
import { toast } from "react-toastify";
import { networkService } from "../services/offline";
import { useInvestmentQuery } from "../queries/useInvestmentQuery";
import { buildSupplierCostMap, getProductUnitCost } from "../helpers/supplierCost";

export const useSaleActions = () => {
  const { saleQuery, createSaleMutation } = useSaleQuery();
  const { investmentsQuery } = useInvestmentQuery();
  const resetSaleDetail = useStore((s) => s.resetSaleDetail);
  const setLoading = useStore((s) => s.setLoading);
  const products = useStore((s) => s.products);
  const supplierCosts = buildSupplierCostMap(investmentsQuery.data ?? []);


  const handleCreateSale = (sale: Sale) => {
    if (sale.sale_products.length <= 0) {
      toast.error("La venta debe tener al menos un producto.");
      return;
    }
    if (sale.customer_name.trim() === "") {
      toast.error("Debe ingresar el nombre del cliente.");
      return;
    }

    for (const item of sale.sale_products) {
      const actual = products.find((p) => p.product_id === item.product_id);
      if (!actual || item.quantity > actual.stock) {
        toast.error(
          `Stock insuficiente para "${item.product_name}". Disponible: ${actual?.stock ?? 0}`
        );
        return;
      }
    }

    // Store the real supplier-backed cost on each sale line so profit
    // reports do not silently fall back to a stale product cost.
    const saleWithCosts: Sale = {
      ...sale,
      sale_products: sale.sale_products.map((item) => {
        const productCost =
          products.find((p) => p.product_id === item.product_id)?.cost ?? 0;
        return {
          ...item,
          cost: getProductUnitCost(
            supplierCosts,
            item.product_id,
            item.cost ?? productCost
          ),
        };
      }),
    };

    setLoading(true);

    createSaleMutation.mutate(saleWithCosts, {
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: ["sales"] });
        await queryClient.invalidateQueries({ queryKey: ["products"] });
        await queryClient.invalidateQueries({ queryKey: ["history"] });
        if (networkService.isOnline) {
          await queryClient.invalidateQueries({ queryKey: ["supplierProducts"] });
          await queryClient.invalidateQueries({ queryKey: ["productSupplierPairs"] });
        }
        await queryClient.refetchQueries({ queryKey: ["sales"] });
        await queryClient.refetchQueries({ queryKey: ["products"] });
        await queryClient.refetchQueries({ queryKey: ["history"] });

        Swal.fire("Éxito", "Venta realizada con exito", "success");

        resetSaleDetail();
        setLoading(false);
      },

      onError: () => {
        Swal.fire("Error", "Hubo un error al crear la venta", "error");
        setLoading(false);
      },
    });
  };

  return {
    saleQuery,
    handleCreateSale,
    isCreatingSale: createSaleMutation.isPending,
  };
};
