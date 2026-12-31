import {
  differenceInCalendarDays,
  eachDayOfInterval,
  eachMonthOfInterval,
  eachYearOfInterval,
  format,
  parseISO,
} from "date-fns";
import type { CurrencyCode } from "../types/account.type";
import type { ChartTransaction } from "../types/transaction.type";

// satu kelompok batang di grafik, amount dalam satuan terkecil
export type ChartItem = {
  key: string; // contoh: "2026-12-31"
  label: string; // tulisan di bawah grafik
  title: string; // tulisan lengkap di tooltip dan tabel
  income: number;
  expense: number;
};

// semakin panjang rentangnya, semakin besar kelompoknya
const PERIODS = {
  day: { key: "yyyy-MM-dd", label: "d MMM", title: "EEE, d MMM yyyy" },
  month: { key: "yyyy-MM", label: "MMM yy", title: "MMMM yyyy" },
  year: { key: "yyyy", label: "yyyy", title: "yyyy" },
};

const getPeriod = (from: Date, to: Date): keyof typeof PERIODS => {
  const days = differenceInCalendarDays(to, from) + 1;
  if (days <= 31) return "day";
  if (days <= 366 * 2) return "month";
  return "year";
};

const getDates = (
  period: keyof typeof PERIODS,
  start: Date,
  end: Date,
): Date[] => {
  if (period === "day") return eachDayOfInterval({ start, end });
  if (period === "month") return eachMonthOfInterval({ start, end });
  return eachYearOfInterval({ start, end });
};

// mata uang transaksinya sama semua: pakai mata uang itu, kalau campur: IDR
export const getChartCurrency = (
  transactions: ChartTransaction[],
  accountCurrency: CurrencyCode,
): CurrencyCode => {
  const first = transactions[0]?.currencyCode ?? accountCurrency;
  const isSame = transactions.every((item) => item.currencyCode === first);
  return isSame ? first : "IDR";
};

// from dan to berbentuk "2026-12-31", transactions urut dari yang paling lama
export const getChartData = (
  transactions: ChartTransaction[],
  currencyCode: CurrencyCode,
  from: string,
  to: string,
): ChartItem[] => {
  if (transactions.length === 0) return [];

  const period = getPeriod(parseISO(from), parseISO(to));
  const formats = PERIODS[period];

  // per hari: tanggal kosong tetap tampil. per bulan dan tahun: dimulai dari
  // transaksi pertama, supaya rentang yang sangat panjang tidak penuh kosong
  const start =
    period === "day"
      ? parseISO(from)
      : new Date(transactions[0].transactionAt);
  const end =
    period === "day"
      ? parseISO(to)
      : new Date(transactions[transactions.length - 1].transactionAt);

  // 1. siapkan semua kelompok dengan nilai 0
  const items = new Map<string, ChartItem>();
  for (const date of getDates(period, start, end)) {
    const key = format(date, formats.key);
    items.set(key, {
      key,
      label: format(date, formats.label),
      title: format(date, formats.title),
      income: 0,
      expense: 0,
    });
  }

  // 2. masukkan setiap transaksi ke kelompoknya
  for (const transaction of transactions) {
    const item = items.get(
      format(new Date(transaction.transactionAt), formats.key),
    );
    if (!item) continue;

    const isSameCurrency = transaction.currencyCode === currencyCode;
    const amount = isSameCurrency
      ? transaction.amount
      : transaction.amountInIdr;

    if (transaction.type === "income") item.income += amount;
    else item.expense += amount;
  }

  return [...items.values()];
};

// angka bulat untuk garis grafik, contoh: 87000 -> [0, 50000, 100000]
export const getChartTicks = (max: number): number[] => {
  if (max <= 0) return [0];
  // jarak antar garis dibulatkan ke atas menjadi 1, 2 atau 5 (x 10, 100, ...)
  const rough = max / 4;
  const power = 10 ** Math.max(0, Math.floor(Math.log10(rough)));
  const step =
    [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough) ?? 10 * power;

  const count = Math.ceil(max / step);
  return Array.from({ length: count + 1 }, (_, index) => index * step);
};
