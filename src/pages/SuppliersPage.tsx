import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BiEdit,
  BiPlus,
  BiSearch,
  BiShow,
  BiTrash,
} from "react-icons/bi";
import { HiOutlineTruck } from "react-icons/hi";
import { useSupplierActions } from "../actions/supplier-actions";
import { Loading } from "../components/ui/Loading";
import { productService } from "../services/productService";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { TextInput } from "../components/ui/FormControls";
import {
  DataTable,
  EmptyState,
  TableBody,
  TableCell,
  TableHead,
  TableHeadCell,
  TableRow,
} from "../components/ui/DataTable";

export const SuppliersPage = () => {
  const { suppliersQuery, handleDeleteSupplier } = useSupplierActions();
  const [search, setSearch] = useState("");

  const pairsQuery = useQuery({
    queryKey: ["productSupplierPairs"],
    queryFn: () => productService.getAllProductSupplierPairs(),
    staleTime: 0,
  });
  const pairs = useMemo(() => pairsQuery.data ?? [], [pairsQuery.data]);

  const supplierProductCount = useMemo(() => {
    const map = new Map<number, number>();
    pairs.forEach((p) => {
      map.set(p.supplier_id, (map.get(p.supplier_id) ?? 0) + 1);
    });
    return map;
  }, [pairs]);

  const suppliers = useMemo(() => {
    const list = suppliersQuery.data ?? [];
    const lowerSearch = search.toLowerCase();
    return list
      .map((s) => ({
        ...s,
        productCount: supplierProductCount.get(s.supplier_id) ?? 0,
      }))
      .filter((s) => {
        if (!lowerSearch) return true;
        return (
          s.name.toLowerCase().includes(lowerSearch) ||
          (s.email ?? "").toLowerCase().includes(lowerSearch) ||
          (s.phone ?? "").toLowerCase().includes(lowerSearch)
        );
      });
  }, [suppliersQuery.data, supplierProductCount, search]);

  if (suppliersQuery.isLoading) return <Loading />;

  return (
    <section className="space-y-6">
      <PageHeader
        title="Proveedores"
        actions={
          <Link to="create">
            <Button>
              <BiPlus size={18} />
              Nuevo proveedor
            </Button>
          </Link>
        }
      />

      <div className="max-w-xl">
        <TextInput
          type="search"
          placeholder="Buscar por nombre, teléfono o email..."
          icon={<BiSearch />}
          aria-label="Buscar proveedores"
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {suppliers.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
          <EmptyState
            icon={<HiOutlineTruck size={26} />}
            title={
              search
                ? "No se encontraron proveedores"
                : "No hay proveedores registrados"
            }
            description={
              search
                ? "Prueba con otro término de búsqueda."
                : "Crea tu primer proveedor para comenzar."
            }
          />
        </div>
      ) : (
        <DataTable>
          <TableHead>
            <TableRow>
              <TableHeadCell>Nombre</TableHeadCell>
              <TableHeadCell className="hidden sm:table-cell">
                Teléfono
              </TableHeadCell>
              <TableHeadCell className="hidden md:table-cell">
                Email
              </TableHeadCell>
              <TableHeadCell className="hidden lg:table-cell">
                Dirección
              </TableHeadCell>
              <TableHeadCell>Productos</TableHeadCell>
              <TableHeadCell className="text-right">
                <span className="sr-only">Acciones</span>
              </TableHeadCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {suppliers.map((supplier) => (
              <TableRow key={supplier.supplier_id}>
                <TableCell className="whitespace-nowrap font-semibold text-gray-900 dark:text-gray-100">
                  {supplier.name}
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  {supplier.phone || "—"}
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {supplier.email || "—"}
                </TableCell>
                <TableCell className="hidden max-w-[220px] truncate lg:table-cell">
                  {supplier.address || "—"}
                </TableCell>
                <TableCell>
                  <span className="inline-flex min-w-8 items-center justify-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                    {supplier.productCount}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-2">
                    <Link to={`${supplier.supplier_id}`}>
                      <Button
                        size="icon"
                        variant="outline"
                        aria-label="Ver proveedor"
                        title="Ver proveedor"
                      >
                        <BiShow size={16} />
                      </Button>
                    </Link>
                    <Link to={`${supplier.supplier_id}/edit`}>
                      <Button
                        size="icon"
                        variant="outline"
                        aria-label="Editar proveedor"
                        title="Editar proveedor"
                      >
                        <BiEdit size={16} />
                      </Button>
                    </Link>
                    <Button
                      size="icon"
                      variant="danger"
                      aria-label="Eliminar proveedor"
                      title="Eliminar proveedor"
                      onClick={() => handleDeleteSupplier(supplier.supplier_id)}
                    >
                      <BiTrash size={16} />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </DataTable>
      )}
    </section>
  );
};
