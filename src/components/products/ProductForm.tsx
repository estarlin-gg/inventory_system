import { useEffect, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { HiOutlineArrowLeft } from "react-icons/hi";
import { ProductCreate, productCreateSchema } from "../../models/product";
import { useProductActions } from "../../actions/product-actions";
import { useProductQuery } from "../../queries/useProductQuery";
import { Loading } from "../ui/Loading";
import { PageHeader } from "../ui/PageHeader";
import { Button } from "../ui/Button";
import { TextArea, TextInput } from "../ui/FormControls";
import { ProductPricingPreview } from "./ProductPricingPreview";

/**
 * Numeric inputs deliver strings, but `reset()` and RHF refs may deliver
 * numbers. Empty values normalize to 0 so an incomplete form never produces
 * `NaN`; invalid values stay `NaN` so Zod shows a clear validation message.
 */
const toNumber = (value: unknown): number => {
  if (value === undefined || value === null) return 0;
  if (typeof value === "number") return value;
  if (typeof value !== "string") return NaN;

  const trimmed = value.trim();
  if (trimmed === "") return 0;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : NaN;
};

const emptyProduct: ProductCreate = {
  product_name: "",
  description: "",
  price: 0,
  cost: 0,
  discount: 0,
  stock: 0,
};

export const ProductForm = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = id !== undefined;
  const parsedId = isEditing ? Number(id) : null;
  const isValidId =
    parsedId !== null && Number.isInteger(parsedId) && parsedId > 0;

  const { productsQuery } = useProductQuery();
  const { handleCreateProduct, handleUpdateProduct } = useProductActions();
  const navigate = useNavigate();

  const product =
    isValidId && productsQuery.data
      ? productsQuery.data.find((item) => item.product_id === parsedId)
      : undefined;

  const {
    handleSubmit,
    register,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ProductCreate>({
    defaultValues: emptyProduct,
    resolver: zodResolver(productCreateSchema),
  });

  const [watchedPrice, watchedCost, watchedDiscount] = useWatch({
    control,
    name: ["price", "cost", "discount"],
  });

  // Evita que un refetch en segundo plano (por ejemplo, tras una venta)
  // sobrescriba lo que el usuario está editando.
  const loadedProductId = useRef<number | null>(null);

  useEffect(() => {
    if (isEditing && product) {
      if (loadedProductId.current === product.product_id) return;
      loadedProductId.current = product.product_id;

      reset({
        product_name: product.product_name,
        description: product.description ?? "",
        price: product.price,
        cost: product.cost,
        discount: product.discount ?? 0,
        stock: product.stock,
      });
      return;
    }

    if (!isEditing) {
      loadedProductId.current = null;
      reset(emptyProduct);
    }
  }, [isEditing, product, reset]);

  if (isEditing && productsQuery.isLoading) return <Loading />;

  if (isEditing && productsQuery.isError) {
    return (
      <section className="space-y-6">
        <Link
          to="/inventory"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-300"
        >
          <HiOutlineArrowLeft size={18} />
          Volver al inventario
        </Link>
        <PageHeader title="No se pudo cargar el producto" />
        <p className="rounded-lg border border-dashed border-gray-200 bg-white p-6 text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
          Ocurrió un error al consultar el inventario. Intenta recargar la
          página.
        </p>
      </section>
    );
  }

  // Un id inválido en la URL NUNCA debe abrir el formulario en modo creación:
  // eso era lo que duplicaba productos al editar por URL directa.
  if (isEditing && (!isValidId || !product)) {
    return (
      <section className="space-y-6">
        <Link
          to="/inventory"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-300"
        >
          <HiOutlineArrowLeft size={18} />
          Volver al inventario
        </Link>
        <PageHeader title="Producto no encontrado" />
        <p className="rounded-lg border border-dashed border-gray-200 bg-white p-6 text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
          El producto que intentas editar no existe o fue eliminado.
        </p>
      </section>
    );
  }

  const onSubmit = async (data: ProductCreate) => {
    if (isEditing) {
      if (!isValidId || !product) return;
      await handleUpdateProduct(product.product_id, data, () =>
        navigate("/inventory")
      );
      return;
    }

    await handleCreateProduct(data, () => navigate("/inventory"));
  };

  return (
    <section className="space-y-6">
      <Link
        to="/inventory"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-300"
      >
        <HiOutlineArrowLeft size={18} />
        Volver al inventario
      </Link>

      <PageHeader title={isEditing ? "Editar producto" : "Crear producto"} />

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6 dark:border-gray-700 dark:bg-gray-800"
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <TextInput
            label="Nombre"
            placeholder="Nombre del producto"
            required
            error={errors.product_name?.message}
            {...register("product_name")}
          />

          <TextInput
            label="Precio de venta"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            required
            error={errors.price?.message}
            {...register("price", { setValueAs: toNumber })}
          />

          <TextInput
            label="Costo de adquisición"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            error={errors.cost?.message}
            {...register("cost", { setValueAs: toNumber })}
          />

          <TextInput
            label="Descuento (%)"
            type="number"
            min="0"
            max="100"
            placeholder="0"
            error={errors.discount?.message}
            {...register("discount", { setValueAs: toNumber })}
          />

          <TextInput
            label="Stock"
            type="number"
            min="0"
            step="1"
            placeholder="0"
            error={errors.stock?.message}
            {...register("stock", { setValueAs: toNumber })}
          />

          <TextArea
            label="Descripción"
            placeholder="Describe el producto (opcional)"
            containerClassName="lg:col-span-2"
            {...register("description")}
          />
        </div>

        <div className="mt-5">
          <ProductPricingPreview
            price={Number(watchedPrice) || 0}
            discount={Number(watchedDiscount) || 0}
            fallbackCost={Number(watchedCost) || 0}
            productId={isValidId ? parsedId ?? undefined : undefined}
          />
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end dark:border-gray-700">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/inventory")}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEditing ? "Guardar cambios" : "Crear producto"}
          </Button>
        </div>
      </form>
    </section>
  );
};
