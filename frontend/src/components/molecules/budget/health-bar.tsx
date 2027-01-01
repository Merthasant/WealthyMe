import type { Budgets } from "@/lib/types/budget.type";
import { cn } from "@/lib/utils";
import {
  getHealthClass,
  getSpentPercent,
} from "@/lib/utils/budget-health.utils";
import { formatCurrency } from "@/lib/utils/currency-format.utils";

interface HealthBarProps {
  data: Budgets;
}

// bar terisi sesuai yang sudah terpakai bulan ini, warnanya dari hijau ke merah
export default function HealthBar({ data }: HealthBarProps) {
  const { name, spentAmount, limitAmount, currencyCode } = data;
  const percent = getSpentPercent(spentAmount, limitAmount);
  const remaining = limitAmount - spentAmount;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <p className="min-w-0 wrap-break-word">
          <span className="font-bold">
            {formatCurrency(spentAmount, currencyCode)}
          </span>{" "}
          <span className="text-muted-foreground">
            of {formatCurrency(limitAmount, currencyCode)}
          </span>
        </p>
        <p className="font-bold">{percent}%</p>
      </div>

      <div
        role="progressbar"
        aria-label={`${name} spent this month`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(percent, 100)}
        aria-valuetext={`${percent}% spent`}
        className="h-2 overflow-hidden rounded-full bg-muted"
      >
        {/* lebih dari 100% tetap penuh, kelebihannya ditulis di bawah */}
        <div
          className={cn(
            "h-full rounded-full transition-all",
            getHealthClass(percent),
          )}
          style={{ width: `${Math.min(percent, 100)}%` }}
        />
      </div>

      <p className="text-sm text-muted-foreground">
        {remaining >= 0
          ? `${formatCurrency(remaining, currencyCode)} left this month`
          : `Over budget by ${formatCurrency(-remaining, currencyCode)}`}
      </p>
    </div>
  );
}
