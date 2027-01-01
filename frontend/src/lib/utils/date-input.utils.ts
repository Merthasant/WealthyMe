import {
  endOfDay,
  endOfMonth,
  format,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfYear,
  subDays,
  subMonths,
} from "date-fns";

// Untuk <input type="date">, contoh: "2026-12-31"
export const toDateInput = (date: Date): string => format(date, "yyyy-MM-dd");

export const getDaysAgo = (days: number): string =>
  toDateInput(subDays(new Date(), days));

// Pilihan cepat rentang tanggal, hari ini ikut dihitung
export const getDatePresets = () => {
  const now = new Date();
  const today = toDateInput(now);
  const lastMonth = subMonths(now, 1);

  return [
    { label: "Last 7 days", from: getDaysAgo(6), to: today },
    { label: "Last 30 days", from: getDaysAgo(29), to: today },
    { label: "This month", from: toDateInput(startOfMonth(now)), to: today },
    {
      label: "Last month",
      from: toDateInput(startOfMonth(lastMonth)),
      to: toDateInput(endOfMonth(lastMonth)),
    },
    { label: "This year", from: toDateInput(startOfYear(now)), to: today },
  ];
};

// contoh: "3 Dec 2026 - 1 Jan 2027", kalau harinya sama cukup satu tanggal
export const formatDateRange = (from: string, to: string): string => {
  const [start, end] = [from, to].map((date) =>
    format(parseISO(date), "d MMM yyyy"),
  );
  return from === to ? start : `${start} - ${end}`;
};

// Untuk <input type="datetime-local">, contoh: "2026-12-31T08:30"
export const toDateTimeInput = (time: number): string =>
  format(new Date(time), "yyyy-MM-dd'T'HH:mm");

export const getNowInput = (): string => toDateTimeInput(Date.now());

// Kebalikannya, dari isi input ke milidetik
export const toStartOfDay = (date: string): number =>
  startOfDay(parseISO(date)).getTime();

export const toEndOfDay = (date: string): number =>
  endOfDay(parseISO(date)).getTime();
