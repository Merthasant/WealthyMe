import {
  queryOptions,
  useMutation,
  useQuery,
  type QueryClient,
} from "@tanstack/react-query";
import {
  createTransaction,
  deleteReceipt,
  deleteTransaction,
  getAllTransactions,
  getTransactionChart,
  restoreTransaction,
  updateTransaction,
} from "../APIs/services/transaction.service";
import type { MutationConfig, QueryConfig } from "../types/query.type";
import type {
  TransactionChartParams,
  TransactionListParams,
} from "../types/transaction.type";
import { accountQueryKey } from "./account.query";
import { budgetQueryKey } from "./budget.query";
import { tagQueryKey } from "./tag.query";

// awalan semua query transaction
export const transactionQueryKey = ["transaction"];

// balance account, budget dan total tag dihitung dari transaction, jadi datanya ikut di refresh
export const refreshTransactions = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: transactionQueryKey });
  queryClient.invalidateQueries({ queryKey: accountQueryKey });
  queryClient.invalidateQueries({ queryKey: budgetQueryKey });
  queryClient.invalidateQueries({ queryKey: tagQueryKey });
};

// get all transaction

const getQueryOptionsAllTransaction = (params: TransactionListParams) => {
  return queryOptions({
    queryKey: [...transactionQueryKey, "all", params],
    queryFn: () => getAllTransactions(params),
  });
};

type UseGetAllTransactionParams = {
  queryConfig?: QueryConfig<typeof getQueryOptionsAllTransaction>;
  optionParams: TransactionListParams;
};

export const useGetAllTransaction = (params: UseGetAllTransactionParams) => {
  return useQuery({
    ...getQueryOptionsAllTransaction(params.optionParams),
    ...params.queryConfig,
  });
};

// get data grafik

const getQueryOptionsTransactionChart = (params: TransactionChartParams) => {
  return queryOptions({
    queryKey: [...transactionQueryKey, "chart", params],
    queryFn: () => getTransactionChart(params),
  });
};

type UseGetTransactionChartParams = {
  queryConfig?: QueryConfig<typeof getQueryOptionsTransactionChart>;
  optionParams: TransactionChartParams;
};

export const useGetTransactionChart = (
  params: UseGetTransactionChartParams,
) => {
  return useQuery({
    ...getQueryOptionsTransactionChart(params.optionParams),
    ...params.queryConfig,
  });
};

// create transaction

type CreateTransactionParams = {
  mutationConfig?: MutationConfig<typeof createTransaction>;
};

export const useCreateTransaction = (params: CreateTransactionParams = {}) => {
  return useMutation({
    mutationFn: createTransaction,
    ...params.mutationConfig,
  });
};

// update transaction

type UpdateTransactionParams = {
  mutationConfig?: MutationConfig<typeof updateTransaction>;
};

export const useUpdateTransaction = (params: UpdateTransactionParams = {}) => {
  return useMutation({
    mutationFn: updateTransaction,
    ...params.mutationConfig,
  });
};

// delete transaction

type DeleteTransactionParams = {
  mutationConfig?: MutationConfig<typeof deleteTransaction>;
};

export const useDeleteTransaction = (params: DeleteTransactionParams = {}) => {
  return useMutation({
    mutationFn: deleteTransaction,
    ...params.mutationConfig,
  });
};

// restore transaction

type RestoreTransactionParams = {
  mutationConfig?: MutationConfig<typeof restoreTransaction>;
};

export const useRestoreTransaction = (
  params: RestoreTransactionParams = {},
) => {
  return useMutation({
    mutationFn: restoreTransaction,
    ...params.mutationConfig,
  });
};

// delete receipt

type DeleteReceiptParams = {
  mutationConfig?: MutationConfig<typeof deleteReceipt>;
};

export const useDeleteReceipt = (params: DeleteReceiptParams = {}) => {
  return useMutation({
    mutationFn: deleteReceipt,
    ...params.mutationConfig,
  });
};
