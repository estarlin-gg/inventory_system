import { useQuery } from "@tanstack/react-query";
import { productService } from "../services/productService";

export const useProductSupplierPairsQuery = () => {
  return useQuery({
    queryKey: ["productSupplierPairs"],
    queryFn: () => productService.getAllProductSupplierPairs(),
    staleTime: 1000 * 60 * 5,
  });
};
