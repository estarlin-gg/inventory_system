import { useSaleQuery } from "../queries/useSaleQuery";
import { useStore } from "../store/store";
import Swal from "sweetalert2";
import { queryClient } from "../queries/queryClient";
import { Sale } from "../models/sale";
import { toast } from "react-toastify";
import { networkService } from "../services/offline";

export const useSaleActions = () => {
  const { saleQuery, createSaleMutation } = useSaleQuery();
  const resetSaleDetail = useStore((s) => s.resetSaleDetail);
  const setLoading = useStore((s) => s.setLoading);
  const products = useStore((s) => s.products);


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

    setLoading(true);

    createSaleMutation.mutate(sale, {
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
