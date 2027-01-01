import TagBadge from "@/components/molecules/tag/tag-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ChildrenProps } from "@/lib/types/components.type";
import type { Transactions } from "@/lib/types/transaction.type";
import { formatCurrency } from "@/lib/utils/currency-format.utils";
import { format } from "date-fns";
import { Link } from "react-router-dom";

interface TransactionDetailProps {
  data: Transactions;
  from: string;
  to: string;
  onClose: () => void;
}

// popup detail satu transaction, hanya untuk dilihat
export default function TransactionDetail({
  data,
  from,
  to,
  onClose,
}: TransactionDetailProps) {
  const { account, category, transactionTags } = data;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{category?.name ?? "No category"}</DialogTitle>
          <DialogDescription>
            {format(new Date(data.transactionAt), "d MMM yyyy, HH:mm")}
          </DialogDescription>
        </DialogHeader>

        <p className="text-2xl font-semibold wrap-break-word">
          {data.type === "income" ? "+" : "-"}
          {formatCurrency(data.amount, data.currencyCode)}
        </p>

        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
          <DetailItem label="Type">{data.type}</DetailItem>
          <DetailItem label="Account">{account.name}</DetailItem>
          <DetailItem label="Note">{data.note || "-"}</DetailItem>
          <DetailItem label="Tags">
            {transactionTags.length === 0 ? (
              "-"
            ) : (
              <span className="flex flex-wrap gap-1">
                {transactionTags.map(({ tag }) => (
                  <TagBadge
                    key={tag.id}
                    name={tag.name}
                    colorName={tag.colorName}
                  />
                ))}
              </span>
            )}
          </DetailItem>
          <DetailItem label="Receipt">
            {data.receiptUrl ? (
              <a href={data.receiptUrl} target="_blank" rel="noreferrer">
                <img
                  src={data.receiptUrl}
                  alt="Receipt"
                  className="max-h-48 rounded-md bg-muted object-contain"
                />
              </a>
            ) : (
              "-"
            )}
          </DetailItem>
        </dl>

        <DialogFooter>
          <Button variant={"outline"} asChild>
            <Link
              to={`/dashboard/transactions?accountId=${account.id}&from=${from}&to=${to}`}
            >
              Open in Transactions
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface DetailItemProps extends ChildrenProps {
  label: string;
}

const DetailItem = ({ label, children }: DetailItemProps) => {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 wrap-break-word">{children}</dd>
    </>
  );
};
