import { Input } from "@/components/ui/input";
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
import { formatCurrency } from "@/lib/utils/currency-format.utils";
import { useUpdateSearchParams } from "@/lib/utils/set-params.utils";

interface TransactionScopeProps {
  accounts: Accounts[];
  account: Accounts;
  from: string;
  to: string;
}

// pilih account dan rentang tanggal, disimpan di URL seperti filter lainnya
export default function TransactionScope({
  accounts,
  account,
  from,
  to,
}: TransactionScopeProps) {
  const updateParams = useUpdateSearchParams();

  return (
    <section className="flex flex-wrap items-end gap-4 py-4">
      <div className="flex flex-col gap-2 w-full sm:w-56">
        <Label htmlFor="transaction-account" className="text-muted-foreground">
          Account
        </Label>
        <Select
          value={account.id}
          onValueChange={(v) => updateParams({ accountId: v, page: null })}
        >
          <SelectTrigger className="w-full" id="transaction-account">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectGroup>
              {accounts.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="transaction-from" className="text-muted-foreground">
          From
        </Label>
        <Input
          id="transaction-from"
          type="date"
          max={to}
          value={from}
          onChange={(e) => updateParams({ from: e.target.value, page: null })}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="transaction-to" className="text-muted-foreground">
          To
        </Label>
        <Input
          id="transaction-to"
          type="date"
          min={from}
          value={to}
          onChange={(e) => updateParams({ to: e.target.value, page: null })}
        />
      </div>

      <div className="sm:ms-auto sm:text-right">
        <p className="text-muted-foreground text-sm">Balance</p>
        <p className="text-xl font-bold tabular-nums">
          {formatCurrency(account.balance, account.currencyCode)}
        </p>
      </div>
    </section>
  );
}
