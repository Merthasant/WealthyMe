import {
  differenceInCalendarDays,
  eachDayOfInterval,
  eachMonthOfInterval,
  eachYearOfInterval,
  format,
  parseISO,
} from "date-fns";
import type { CurrencyCode } from "../types/account.type";
import type {
  ChartTransaction,
  TransactionType,
} from "../types/transaction.type";
import { colorNameList, getColorValue } from "./color.utils";

// satu kelompok batang di grafik, amount dalam satuan terkecil
export type ChartItem = {
  key: string; // contoh: "2026-12-31"
  label: string; // tulisan di bawah grafik
  title: string; // tulisan lengkap di tooltip
  income: number;
  expense: number;
  balance: number; // saldo di akhir kelompok ini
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

// semua transaksi memakai mata uang account: pakai itu, kalau tidak: IDR
export const getChartCurrency = (
  transactions: ChartTransaction[],
  accountCurrency: CurrencyCode,
): CurrencyCode => {
  const isSame = transactions.every(
    (item) => item.currencyCode === accountCurrency,
  );
  return isSame ? accountCurrency : "IDR";
};

// amount dalam mata uang grafik
const getChartAmount = (
  transaction: ChartTransaction,
  currencyCode: CurrencyCode,
): number =>
  transaction.currencyCode === currencyCode
    ? transaction.amount
    : transaction.amountInIdr;

// from dan to berbentuk "2026-12-31", transactions urut dari yang paling lama
// endBalance: saldo di akhir rentang tanggal, dalam mata uang grafik
export const getChartData = (
  transactions: ChartTransaction[],
  currencyCode: CurrencyCode,
  endBalance: number,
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
      balance: 0,
    });
  }

  // 2. masukkan setiap transaksi ke kelompoknya
  for (const transaction of transactions) {
    const item = items.get(
      format(new Date(transaction.transactionAt), formats.key),
    );
    if (!item) continue;

    const amount = getChartAmount(transaction, currencyCode);

    if (transaction.type === "income") item.income += amount;
    else item.expense += amount;
  }

  // 3. saldo dihitung mundur: saldo sebelumnya = saldo sekarang - income + expense
  const result = [...items.values()];
  let balance = endBalance;
  for (const item of result.toReversed()) {
    item.balance = balance;
    balance = balance - item.income + item.expense;
  }

  return result;
};

// donat dikelompokkan per category atau per tag
export type BreakdownGroup = "category" | "tag";

// satu potong donat, amount dalam satuan terkecil
export type BreakdownItem = {
  id: string;
  name: string;
  amount: number;
  fill: string; // warna potongannya
};

const MAX_ITEMS = 5; // sisanya digabung menjadi "Other"

// category atau tag di satu transaksi. tag bisa lebih dari satu
const getLabels = (transaction: ChartTransaction, group: BreakdownGroup) => {
  if (group === "tag") return transaction.transactionTags.map(({ tag }) => tag);
  return transaction.category ? [transaction.category] : [];
};

// total income atau expense per category atau tag, urut dari yang terbesar
export const getBreakdown = (
  transactions: ChartTransaction[],
  currencyCode: CurrencyCode,
  type: TransactionType,
  group: BreakdownGroup,
): BreakdownItem[] => {
  const noLabel = { id: "none", name: `No ${group}`, colorName: "gray" };

  // 1. jumlahkan amount di setiap category atau tag
  const items = new Map<string, BreakdownItem & { colorName: string }>();
  for (const transaction of transactions) {
    if (transaction.type !== type) continue;

    const amount = getChartAmount(transaction, currencyCode);
    const labels = getLabels(transaction, group);

    // transaksi dengan 2 tag dihitung penuh di masing-masing tag
    for (const label of labels.length > 0 ? labels : [noLabel]) {
      const item = items.get(label.id) ?? { ...label, amount: 0, fill: "" };
      item.amount += amount;
      items.set(label.id, item);
    }
  }

  // 2. urutkan dari yang terbesar
  const sorted = [...items.values()].sort((a, b) => b.amount - a.amount);
  // kalau sisanya hanya satu, tidak perlu digabung
  const showAll = sorted.length <= MAX_ITEMS + 1;
  const shown = showAll ? sorted : sorted.slice(0, MAX_ITEMS);
  const rest = showAll ? [] : sorted.slice(MAX_ITEMS);

  // 3. beri warna. kalau warnanya sudah dipakai potongan lain, pakai warna
  // yang masih kosong. abu-abu khusus untuk "No ..." dan "Other"
  const usedColors = ["gray"];
  for (const item of shown) {
    if (item.id === noLabel.id) {
      item.fill = getColorValue("gray");
      continue;
    }
    const isUsed = usedColors.includes(item.colorName);
    const freeColor = colorNameList.find((name) => !usedColors.includes(name));
    const color = isUsed && freeColor ? freeColor : item.colorName;
    usedColors.push(color);
    item.fill = getColorValue(color);
  }
  if (rest.length === 0) return shown;

  // 4. gabungkan sisanya
  const other: BreakdownItem = {
    id: "other",
    name: `Other (${rest.length} ${group === "tag" ? "tags" : "categories"})`,
    amount: rest.reduce((total, item) => total + item.amount, 0),
    fill: "var(--muted-foreground)",
  };
  return [...shown, other];
};

// angka bulat untuk garis grafik, contoh: 0 dan 87000 -> [0, 50000, 100000]
// min bisa di bawah 0 kalau saldonya minus
export const getChartTicks = (min: number, max: number): number[] => {
  const range = max - min;
  if (range <= 0) return [0];
  // jarak antar garis dibulatkan ke atas menjadi 1, 2 atau 5 (x 10, 100, ...)
  const rough = range / 4;
  const power = 10 ** Math.max(0, Math.floor(Math.log10(rough)));
  const step =
    [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough) ?? 10 * power;

  const first = Math.floor(min / step);
  const last = Math.ceil(max / step);
  return Array.from(
    { length: last - first + 1 },
    (_, index) => (first + index) * step,
  );
};
