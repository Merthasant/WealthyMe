import { endOfDay, format, parseISO, startOfDay, subDays } from "date-fns";

// Untuk <input type="date">, contoh: "2026-12-31"
export const getDaysAgo = (days: number): string =>
  format(subDays(new Date(), days), "yyyy-MM-dd");

// Untuk <input type="datetime-local">, contoh: "2026-12-31T08:30"
export const toDateTimeInput = (time: number): string =>
  format(new Date(time), "yyyy-MM-dd'T'HH:mm");

export const getNowInput = (): string => toDateTimeInput(Date.now());

// Kebalikannya, dari isi input ke milidetik
export const toStartOfDay = (date: string): number =>
  startOfDay(parseISO(date)).getTime();

export const toEndOfDay = (date: string): number =>
  endOfDay(parseISO(date)).getTime();
