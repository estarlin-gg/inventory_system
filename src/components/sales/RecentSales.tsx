import { Button } from "../ui/Button";
import {
  DataTable,
  TableBody,
  TableCell,
  TableHead,
  TableHeadCell,
  TableRow,
} from "../ui/DataTable";

const mockSales = [
  { date: "Apple MacBook Pro 17\"", customer: "Sliver", total: "$2999" },
  { date: "Microsoft Surface Pro", customer: "White", total: "$1999" },
  { date: "Magic Mouse 2", customer: "Black", total: "$99" },
  { date: "Magic Mouse 2", customer: "Black", total: "$99" },
  { date: "Magic Mouse 2", customer: "Black", total: "$99" },
  { date: "Magic Mouse 2", customer: "Black", total: "$99" },
  { date: "Magic Mouse 2", customer: "Black", total: "$99" },
  { date: "Magic Mouse 2", customer: "Black", total: "$99" },
];

export const RecentSales = () => {
  return (
    <DataTable>
      <TableHead>
        <TableRow>
          <TableHeadCell>Fecha</TableHeadCell>
          <TableHeadCell>Cliente</TableHeadCell>
          <TableHeadCell>Total</TableHeadCell>
          <TableHeadCell className="text-right">
            <span className="sr-only">Acciones</span>
          </TableHeadCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {mockSales.map((sale, index) => (
          <TableRow key={`${sale.date}-${index}`}>
            <TableCell className="whitespace-nowrap font-medium text-gray-900 dark:text-gray-100">
              {sale.date}
            </TableCell>
            <TableCell>{sale.customer}</TableCell>
            <TableCell>{sale.total}</TableCell>
            <TableCell className="text-right">
              <Button size="sm" variant="outline">
                Detalles
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </DataTable>
  );
};
