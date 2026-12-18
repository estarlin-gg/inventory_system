import { useProductQuery } from "../queries/useProductQuery";
import Swal from "sweetalert2";

import { ProductCreate } from "../models/product";
import { queryClient } from "../queries/queryClient";
import { useStore } from "../store/store";

const getErrorMessage = (err: unknown, fallback: string): string => {
  if (err instanceof Error && err.message.trim()) return err.message;
  if (typeof err === "object" && err !== null && "message" in err) {
    const message = (err as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message;
  }
  return fallback;
};

export const useProductActions = () => {
  const {
    productsQuery,
    createProductMutation,
    updateProductMutation,
    deleteProductMutation,
  } = useProductQuery();
  const setLoading = useStore((s) => s.setLoading);

  // CREATE
  const handleCreateProduct = async (data: ProductCreate, onSuccess?: () => void) => {
    setLoading(true);
    try {
      const created = await createProductMutation.mutateAsync(data);
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      Swal.fire("Success", "Product created successfully.", "success");
      onSuccess?.();
      return created;
    } catch (err) {
      console.error("Error creating product:", err);
      Swal.fire(
        "Error",
        getErrorMessage(err, "The product could not be created."),
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // UPDATE
  const handleUpdateProduct = async (id: number, p: ProductCreate, onSuccess?: () => void) => {
    setLoading(true);
    try {
      const updated = await updateProductMutation.mutateAsync({ id, p });
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      Swal.fire("Success", "Product updated successfully.", "success");
      onSuccess?.();
      return updated;
    } catch (err) {
      console.error("Error updating product:", err);
      Swal.fire(
        "Error",
        getErrorMessage(err, "The product could not be updated."),
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // DELETE
  const handleDeleteProduct = async (id: number) => {
    setLoading(true);
    try {
      await deleteProductMutation.mutateAsync(id);
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      Swal.fire("Success", "Product deleted successfully.", "success");
    } catch (err) {
      console.error("Error deleting product:", err);
      Swal.fire(
        "Error",
        getErrorMessage(err, "The product could not be deleted."),
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    productsQuery,
    handleCreateProduct,
    handleUpdateProduct,
    handleDeleteProduct,
  };
};
