import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { CurrencyCode } from "@/lib/types/account.type";
import type { ChartItem } from "@/lib/utils/chart-data.utils";
import { formatCurrency } from "@/lib/utils/currency-format.utils";

interface ChartTableProps {
  data: ChartItem[];
  currencyCode: CurrencyCode;
}

// isi grafik dalam bentuk tabel, berguna di mobile karena tidak ada hover
export default function ChartTable({ data, currencyCode }: ChartTableProps) {
  // tanggal tanpa transaksi tidak perlu ditampilkan
  const rows = data.filter((item) => item.income > 0 || item.expense > 0);

  return (
    <details>
      <summary className="w-fit cursor-pointer text-sm text-muted-foreground hover:text-foreground">
        View as table
      </summary>
      <Table className="mt-2">
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Income</TableHead>
            <TableHead className="text-right">Expense</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((item) => (
            <TableRow key={item.key}>
              <TableCell>{item.title}</TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCurrency(item.income, currencyCode)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCurrency(item.expense, currencyCode)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </details>
  );
}
