import { isValid, parseISO } from "date-fns";
import type {
  AccountSoryByParam,
  AccountTypeParam,
  CategoryTypeParam,
  SortOrderParam,
  TransactionSortByParam,
  sortByParam,
} from "../types/options-param";

export const getNumberParam = (
  searchParams: URLSearchParams,
  key: string,
  fallback: number,
): number => {
  const raw = searchParams.get(key);
  if (raw === null) return fallback;
  const parsed = Number(raw);
  return Number.isNaN(parsed) ? fallback : parsed;
};

export const getSortOrderParam = (
  searchParams: URLSearchParams,
  fallback: SortOrderParam,
): SortOrderParam => {
  const raw = searchParams.get("sortOrder"); // pasti key sortOrder
  if (raw === null) return fallback;
  if (raw !== "desc" && raw !== "asc") return "desc";
  return raw;
};

export const getAccountSoryByParam = (
  searchParams: URLSearchParams,
  fallback: AccountSoryByParam,
): AccountSoryByParam => {
  const raw = searchParams.get("sortBy"); // pasti key sortBy
  if (raw === null) return fallback;
  if (raw !== "createdAt" && raw !== "updatedAt" && raw !== "balance")
    return "updatedAt";
  return raw;
};

export const getAccountTypeParam = (
  searchParams: URLSearchParams,
  fallback: AccountTypeParam,
): AccountTypeParam => {
  const raw = searchParams.get("type"); // pasti key Type
  if (raw === null) return fallback;
  if (
    raw !== "cash" &&
    raw !== "e_wallet" &&
    raw !== "bank" &&
    raw !== "investment" &&
    raw !== "all"
  )
    return "all";
  return raw;
};

export const getSortByParam = (
  searchParams: URLSearchParams,
  fallback: sortByParam,
): sortByParam => {
  const raw = searchParams.get("sortBy"); // pasti key sortBy
  if (raw !== "createdAt" && raw !== "updatedAt") return fallback;
  return raw;
};

export const getCategoryTypeParam = (
  searchParams: URLSearchParams,
  fallback: CategoryTypeParam,
): CategoryTypeParam => {
  const raw = searchParams.get("type"); // pasti key type
  if (raw !== "income" && raw !== "expense" && raw !== "all") return fallback;
  return raw;
};

export const getTransactionSortByParam = (
  searchParams: URLSearchParams,
  fallback: TransactionSortByParam,
): TransactionSortByParam => {
  const raw = searchParams.get("sortBy"); // pasti key sortBy
  if (
    raw !== "createdAt" &&
    raw !== "updatedAt" &&
    raw !== "amount" &&
    raw !== "transactionAt"
  )
    return fallback;
  return raw;
};

// tanggal di URL berbentuk 2026-12-31, selain itu memakai fallback
export const getDateParam = (
  searchParams: URLSearchParams,
  key: string,
  fallback: string,
): string => {
  const raw = searchParams.get(key);
  if (raw === null || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return fallback;
  // tanggal yang tidak ada, misal 2026-02-31, juga ditolak
  return isValid(parseISO(raw)) ? raw : fallback;
};
