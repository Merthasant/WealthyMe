import { DynamicIcon } from "@/components/dynamic-icon";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import type { Accounts } from "@/lib/types/account.type";
import { cn } from "@/lib/utils";
import { getColorClass } from "@/lib/utils/color.utils";
import { formatCurrency } from "@/lib/utils/currency-format.utils";
import { getAccountIcon } from "@/lib/utils/get-account-icon.utils";
import DeleteAccountBtn from "./delete-account-btn";
import EditAccountBtn from "./edit-account-btn";

interface AccountCardProps {
  data: Accounts;
}

export default function AccountCard({ data }: AccountCardProps) {
  return (
    <Card className="bg-radial-[at_25%_25%] h-fit from-muted from-50% to-primary/10 shadow-xl hover:scale-101 transition-all hover:from-5% ease-in-out">
      <CardHeader>
        <DynamicIcon
          name={getAccountIcon(data.type)}
          className={cn(
            "min-w-10 min-h-10 text-white p-2 rounded-xl",
            getColorClass(data.colorName),
          )}
        />
        <CardAction className="row-span-1">
          <EditAccountBtn data={data} />
          <DeleteAccountBtn data={data} />
        </CardAction>
        <CardDescription className="mt-3 col-span-2 min-w-0">
          <p className="font-bold">BALANCE:</p>
          <p className="text-2xl text-foreground font-bold truncate mt-3">
            {formatCurrency(data.balance, data.currencyCode)}
          </p>
        </CardDescription>
      </CardHeader>
      <CardFooter className="gap-2 text-sm">
        <p className="uppercase text-foreground font-bold truncate">
          {data.name}
        </p>
        <span className="bg-muted text-muted-foreground shadow-lg px-2 rounded-lg whitespace-nowrap">
          {data.type.replace("_", " ")}
        </span>
        <span className="bg-primary text-primary-foreground px-2 rounded-lg">
          {data.currencyCode}
        </span>
      </CardFooter>
    </Card>
  );
}
