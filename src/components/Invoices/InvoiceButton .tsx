import { PDFDownloadLink } from "@react-pdf/renderer";
import { BiPrinter } from "react-icons/bi";
import InvoicePDF from "./invoicePDF";
import { Sale } from "../../models/sale";
import { Button } from "../ui/Button";

export const InvoiceButton = ({ sale }: { sale: Sale }) => {
  if (!sale?.id) return null;

  return (
    <PDFDownloadLink
      document={<InvoicePDF sale={sale} />}
      fileName={`Factura_${sale.id}.pdf`}
      key={sale.id}
    >
      {({ loading }) => (
        <Button
          size="icon"
          variant="outline"
          disabled={loading}
          aria-label="Descargar factura"
          title="Descargar factura"
        >
          <BiPrinter size={18} />
        </Button>
      )}
    </PDFDownloadLink>
  );
};
