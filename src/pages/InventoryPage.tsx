import { Link } from "react-router-dom";
import { BiSearch } from "react-icons/bi";
import { CgAdd } from "react-icons/cg";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { TextInput } from "../components/ui/FormControls";
import { ProductList } from "../components/products/ProductList";
import { ProductSupplierStockPanel } from "../components/products/ProductSupplierStockPanel";
import { useSearch } from "../hooks/useSearch";
import { useStore } from "../store/store";
import { useProductQuery } from "../queries/useProductQuery";
import { Loading } from "../components/ui/Loading";

export const InventoryPage = () => {
  const setSelectedProduct = useStore((s) => s.setSelectedProduct);
  const { filteredP, setSearch } = useSearch();
  const { productsQuery } = useProductQuery();

  if (productsQuery.isLoading) return <Loading />;
  if (productsQuery.isError) return <p>Error al cargar productos</p>;

  return (
    <section className="space-y-6">
      <PageHeader
        title="Inventario"
        actions={
          <Link to="create">
            <Button onClick={() => setSelectedProduct(null)}>
              <CgAdd size={18} />
              Nuevo producto
            </Button>
          </Link>
        }
      />

      <div className="max-w-xl">
        <TextInput
          type="search"
          placeholder="Buscar por nombre de producto..."
          icon={<BiSearch />}
          aria-label="Buscar productos"
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <ProductSupplierStockPanel products={productsQuery.data ?? []} />

      <ProductList
        data={filteredP}
        type="edit"
        emptyMessage="No hay productos en el inventario"
      />
    </section>
  );
};
