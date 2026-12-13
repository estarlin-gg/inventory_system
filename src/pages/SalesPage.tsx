import { BiSearch } from "react-icons/bi";
import { PageHeader } from "../components/ui/PageHeader";
import { TextInput } from "../components/ui/FormControls";
import { ProductList } from "../components/products/ProductList";
import { useSearch } from "../hooks/useSearch";
import { ShoopList } from "../components/sales/ShoopList";
import { Loading } from "../components/ui/Loading";
import { useProductQuery } from "../queries/useProductQuery";

export const SalesPage = () => {
  const { filteredP, setSearch } = useSearch();
  const { productsQuery } = useProductQuery();

  if (productsQuery.isLoading) return <Loading />;

  return (
    <section className="space-y-6 pb-24">
      <PageHeader title="Punto de venta" />

      <div className="max-w-xl">
        <TextInput
          type="search"
          placeholder="Buscar producto para vender..."
          icon={<BiSearch />}
          aria-label="Buscar productos"
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <ShoopList />

      <ProductList
        data={filteredP}
        type="sale"
        emptyMessage="No hay productos disponibles para vender"
      />
    </section>
  );
};
