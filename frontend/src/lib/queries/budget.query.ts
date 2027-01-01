import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";
import {
  createBudget,
  deleteBudget,
  getAllBudgets,
  updateBudget,
} from "../APIs/services/budget.service";
import type { MutationConfig, QueryConfig } from "../types/query.type";
import type { BaseOptionParams } from "../types/options-param";

// awalan semua query budget, dipakai untuk refresh semua data budget sekaligus
export const budgetQueryKey = ["budget"];

// get all budget

export const getQueryKeyAllBudget = ({
  page,
  limit,
  search,
  sortBy,
  sortOrder,
}: BaseOptionParams) => [
  ...budgetQueryKey,
  "all",
  page,
  limit,
  search,
  sortBy,
  sortOrder,
];

const getQueryOptionsAllBudget = (params: BaseOptionParams) => {
  return queryOptions({
    queryKey: getQueryKeyAllBudget(params),
    queryFn: () => getAllBudgets(params),
  });
};

type UseGetAllBudgetParams = {
  queryConfig?: QueryConfig<typeof getQueryOptionsAllBudget>;
  optionParams: BaseOptionParams;
};

export const useGetAllBudget = (params: UseGetAllBudgetParams) => {
  return useQuery({
    ...getQueryOptionsAllBudget(params.optionParams),
    ...params.queryConfig,
  });
};

// create budget

type CreateBudgetParams = {
  mutationConfig?: MutationConfig<typeof createBudget>;
};

export const useCreateBudget = (params: CreateBudgetParams = {}) => {
  return useMutation({
    mutationFn: createBudget,
    ...params.mutationConfig,
  });
};

// update budget

type UpdateBudgetParams = {
  mutationConfig?: MutationConfig<typeof updateBudget>;
};

export const useUpdateBudget = (params: UpdateBudgetParams = {}) => {
  return useMutation({
    mutationFn: updateBudget,
    ...params.mutationConfig,
  });
};

// delete budget

type DeleteBudgetParams = {
  mutationConfig?: MutationConfig<typeof deleteBudget>;
};

export const useDeleteBudget = (params: DeleteBudgetParams = {}) => {
  return useMutation({
    mutationFn: deleteBudget,
    ...params.mutationConfig,
  });
};
