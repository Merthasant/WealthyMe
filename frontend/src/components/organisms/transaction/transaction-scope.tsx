import DateRangePicker from "@/components/molecules/date-range-picker.molecule";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Accounts } from "@/lib/types/account.type";
import type { ChildrenProps } from "@/lib/types/components.type";
import { cn } from "@/lib/utils";
import { useUpdateSearchParams } from "@/lib/utils/set-params.utils";

// nilai untuk pilihan "All accounts"
const ALL = "all";

interface TransactionScopeProps extends Partial<ChildrenProps> {
  accounts: Accounts[];
  // kosong artinya semua account, hanya bisa kalau allowAll
  accountId?: string;
  allowAll?: boolean;
  // di dashboard balance nya sudah ada di kartu
  balance?: string;
  from: string;
  to: string;
}

// pilih account dan rentang tanggal, disimpan di URL seperti filter lainnya
// children untuk filter tambahan di sebelah tanggal
export default function TransactionScope({
  accounts,
  accountId,
  allowAll = false,
  balance,
  from,
  to,
  children,
}: TransactionScopeProps) {
  const updateParams = useUpdateSearchParams();
  // dashboard harus muat satu layar, jadi labelnya disembunyikan
  const labelClass = cn(
    "text-muted-foreground",
    allowAll && "one-screen:sr-only",
  );

  return (
    <section
      className={cn(
        "flex flex-wrap items-end gap-4 py-4",
        allowAll && "one-screen:pt-0 one-screen:pb-3",
      )}
    >
      <div className="flex flex-col gap-2 w-full sm:w-56">
        <Label htmlFor="transaction-account" className={labelClass}>
          Account
        </Label>
        <Select
          value={accountId ?? ALL}
          onValueChange={(v) =>
            updateParams({ accountId: v === ALL ? null : v, page: null })
          }
        >
          <SelectTrigger className="w-full" id="transaction-account">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectGroup>
              {allowAll && <SelectItem value={ALL}>All accounts</SelectItem>}
              {accounts.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2 w-full sm:w-auto">
        <Label htmlFor="transaction-dates" className={labelClass}>
          Dates
        </Label>
        <DateRangePicker
          id="transaction-dates"
          from={from}
          to={to}
          onChange={(newFrom, newTo) =>
            updateParams({ from: newFrom, to: newTo, page: null })
          }
        />
      </div>

      {children}

      {balance && (
        <div className="sm:ms-auto sm:text-right">
          <p className="text-muted-foreground text-sm">Balance</p>
          <p className="text-xl font-bold tabular-nums">{balance}</p>
        </div>
      )}
    </section>
  );
}
