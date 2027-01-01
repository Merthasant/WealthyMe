import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";
import {
  createAccount,
  deleteAccount,
  getAccountSummary,
  getAllAccounts,
  getOneAccount,
  updateAccount,
} from "../APIs/services/account.service";
import type { MutationConfig, QueryConfig } from "../types/query.type";
import type { AccountOptionParams } from "../types/options-param";
import { useAccountStore } from "@/store/account.store";

export const idAccountSelected = () =>
  useAccountStore.getState().idAccountSelected;

// awalan semua query account, dipakai untuk refresh semua data account sekaligus
export const accountQueryKey = ["account"];

export const getQueryKeyOneAccount = (id: string) => [
  ...accountQueryKey,
  "one",
  id,
];

// get one account
const getQueryOptionsOneAccount = (id: string) => {
  return queryOptions({
    queryKey: getQueryKeyOneAccount(id),
    queryFn: () => getOneAccount(id),
  });
};

type UseGetOneAccountParams = {
  queryConfig?: QueryConfig<typeof getQueryOptionsOneAccount>;
  id: string;
};

export const useGetOneAccount = (params: UseGetOneAccountParams) => {
  return useQuery({
    ...getQueryOptionsOneAccount(params.id),
    ...params.queryConfig,
  });
};

// get total balance semua account
const getQueryOptionsAccountSummary = () => {
  return queryOptions({
    queryKey: [...accountQueryKey, "summary"],
    queryFn: getAccountSummary,
  });
};

type UseGetAccountSummaryParams = {
  queryConfig?: QueryConfig<typeof getQueryOptionsAccountSummary>;
};

export const useGetAccountSummary = (
  params: UseGetAccountSummaryParams = {},
) => {
  return useQuery({
    ...getQueryOptionsAccountSummary(),
    ...params.queryConfig,
  });
};

// get all account

export const getQueryKeyAllAccount = ({
  page,
  limit,
  search,
  sortBy,
  sortOrder,
  type,
}: AccountOptionParams) => [
  ...accountQueryKey,
  "all",
  page,
  limit,
  search,
  sortBy,
  sortOrder,
  type,
];

const getQueryOptionsAllAccount = (params: AccountOptionParams) => {
  return queryOptions({
    queryKey: getQueryKeyAllAccount(params),
    queryFn: () => getAllAccounts(params),
  });
};

type UseGetAllAccountParams = {
  queryConfig?: QueryConfig<typeof getQueryOptionsAllAccount>;
  optionParams: AccountOptionParams;
};

export const useGetAllAccount = (params: UseGetAllAccountParams) => {
  return useQuery({
    ...getQueryOptionsAllAccount(params.optionParams),
    ...params.queryConfig,
  });
};

// create account

type CreateAccountParams = {
  mutationConfig?: MutationConfig<typeof createAccount>;
};

export const useCreateAccount = (params: CreateAccountParams = {}) => {
  return useMutation({
    mutationFn: createAccount,
    ...params.mutationConfig,
  });
};

// update account

type UpdateAccountParams = {
  mutationConfig?: MutationConfig<typeof updateAccount>;
};

export const useUpdateAccount = (params: UpdateAccountParams = {}) => {
  return useMutation({
    mutationFn: updateAccount,
    ...params.mutationConfig,
  });
};

// delete account

type DeleteAccountParams = {
  mutationConfig?: MutationConfig<typeof deleteAccount>;
};

export const useDeleteAccount = (params: DeleteAccountParams = {}) => {
  return useMutation({
    mutationFn: deleteAccount,
    ...params.mutationConfig,
  });
};
