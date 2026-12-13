import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { HiOutlineArrowLeft } from "react-icons/hi";
import {
  SupplierCreate,
  supplierCreateSchema,
} from "../../models/supplier";
import { useSupplierActions } from "../../actions/supplier-actions";
import { useSupplierQuery } from "../../queries/useSupplierQuery";
import { useEffect } from "react";
import { Loading } from "../ui/Loading";
import { PageHeader } from "../ui/PageHeader";
import { Button } from "../ui/Button";
import { TextArea, TextInput } from "../ui/FormControls";

export const SupplierForm = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { handleCreateSupplier, handleUpdateSupplier } = useSupplierActions();
  const { suppliersQuery } = useSupplierQuery();

  const {
    handleSubmit,
    register,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SupplierCreate>({
    resolver: zodResolver(supplierCreateSchema),
  });

  useEffect(() => {
    if (isEdit && suppliersQuery.data) {
      const supplier = suppliersQuery.data.find(
        (s) => s.supplier_id === Number(id)
      );
      if (supplier) {
        reset({
          name: supplier.name,
          phone: supplier.phone ?? "",
          email: supplier.email ?? "",
          address: supplier.address ?? "",
        });
      }
    }
  }, [isEdit, id, suppliersQuery.data, reset]);

  if (isEdit && suppliersQuery.isLoading) return <Loading />;

  const onSubmit = (data: SupplierCreate) => {
    if (isEdit) {
      handleUpdateSupplier(Number(id), data, () => navigate(-1));
    } else {
      handleCreateSupplier(data, () => navigate(-1));
    }
  };

  return (
    <section className="space-y-6">
      <Link
        to="../"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-300"
      >
        <HiOutlineArrowLeft size={18} />
        Volver a proveedores
      </Link>

      <PageHeader title={isEdit ? "Editar proveedor" : "Crear proveedor"} />

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6 dark:border-gray-700 dark:bg-gray-800"
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <TextInput
            label="Nombre"
            placeholder="Nombre del proveedor"
            required
            error={errors.name?.message}
            {...register("name")}
          />

          <TextInput
            label="Teléfono"
            placeholder="Número de teléfono"
            error={errors.phone?.message}
            {...register("phone")}
          />

          <TextInput
            label="Email"
            type="email"
            placeholder="correo@ejemplo.com"
            error={errors.email?.message}
            {...register("email")}
          />

          <TextArea
            label="Dirección"
            placeholder="Dirección del proveedor"
            containerClassName="lg:col-span-2"
            error={errors.address?.message}
            {...register("address")}
          />
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end dark:border-gray-700">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(-1)}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEdit ? "Guardar cambios" : "Crear proveedor"}
          </Button>
        </div>
      </form>
    </section>
  );
};
