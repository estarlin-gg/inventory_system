import { BiSearch } from "react-icons/bi";
import { useStore } from "../store/store";
import { SalesTable } from "../components/sales/SaleTable";
import { useFilter } from "../hooks/useFilter";
import { useHistoryQuery } from "../queries/useHistoryQuery";
import { Loading } from "../components/ui/Loading";
import { PageHeader } from "../components/ui/PageHeader";
import { TextInput } from "../components/ui/FormControls";

export const HistoryPage = () => {
  const sales = useStore((state) => state.sales);
  const { setDate, setQuery, filteredData } = useFilter(sales);
  const { historyQuery } = useHistoryQuery();

  if (historyQuery.isLoading) {
    return <Loading />;
  }

  const today = new Date().toISOString().split("T")[0];

  return (
    <section className="space-y-6">
      <PageHeader title="Historial de ventas" />

      <div className="grid grid-cols-1 gap-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm md:grid-cols-[minmax(0,1fr)_220px] dark:border-gray-700 dark:bg-gray-800">
        <TextInput
          type="search"
          label="Buscar"
          placeholder="Busca por ID o cliente..."
          icon={<BiSearch />}
          aria-label="Buscar ventas"
          onChange={(e) => setQuery(e.target.value)}
        />

        <TextInput
          type="date"
          label="Fecha"
          max={today}
          aria-label="Filtrar por fecha"
          onChange={(e) => {
            const value = e.target.value;
            setDate(value ? new Date(`${value}T00:00:00`) : null);
          }}
        />
      </div>

      <SalesTable
        sales={filteredData}
        showId={true}
        showButtons="both"
        pagination={true}
      />
    </section>
  );
};
