import { currencyType, transactionType } from "@/generated/prisma/browser";
import { convertCurrency } from "./currency.utils";

export type TransactionSumRows = {
  type: transactionType;
  currencyCode: currencyType;
  _sum: { amount: bigint | null };
};

type BalanceByCurrency = Record<currencyType, bigint>;

export const calculateBalancePerCurrency = (rows: TransactionSumRows[]) => {
  const balances: BalanceByCurrency = { EUR: 0n, IDR: 0n, SGD: 0n, USD: 0n };

  for (const row of rows) {
    const amount = row._sum.amount ?? 0n;
    const isMoneyIn = row.type === "income" || row.type === "transfer_in";

    if (isMoneyIn) balances[row.currencyCode] += amount;
    else balances[row.currencyCode] -= amount;
  }

  return balances;
};

export const calculateTotalBalance = (
  balances: BalanceByCurrency,
  to: currencyType,
) => {
  const { EUR, IDR, SGD, USD } = balances;

  return (
    convertCurrency(EUR, "EUR", to) +
    convertCurrency(IDR, "IDR", to) +
    convertCurrency(SGD, "SGD", to) +
    convertCurrency(USD, "USD", to)
  );
};

// balance account = saldo awal + semua transaksi, dalam currency account itu sendiri
export const calculateAccountBalance = (
  account: { initialBalance: bigint; currencyCode: currencyType },
  rows: TransactionSumRows[],
) => {
  const balances = calculateBalancePerCurrency(rows);
  const transactionTotal = calculateTotalBalance(balances, account.currencyCode);

  return account.initialBalance + transactionTotal;
};
