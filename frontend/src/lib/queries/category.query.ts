import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";
import {
  createCategory,
  deleteCategory,
  getAllCategories,
  updateCategory,
} from "../APIs/services/category.service";
import type { MutationConfig, QueryConfig } from "../types/query.type";
import type { CategoryOptionParams } from "../types/options-param";

// awalan semua query category, dipakai untuk refresh semua data category sekaligus
export const categoryQueryKey = ["category"];

// get all category

export const getQueryKeyAllCategory = ({
  page,
  limit,
  search,
  sortBy,
  sortOrder,
  type,
}: CategoryOptionParams) => [
  ...categoryQueryKey,
  "all",
  page,
  limit,
  search,
  sortBy,
  sortOrder,
  type,
];

const getQueryOptionsAllCategory = (params: CategoryOptionParams) => {
  return queryOptions({
    queryKey: getQueryKeyAllCategory(params),
    queryFn: () => getAllCategories(params),
  });
};

type UseGetAllCategoryParams = {
  queryConfig?: QueryConfig<typeof getQueryOptionsAllCategory>;
  optionParams: CategoryOptionParams;
};

export const useGetAllCategory = (params: UseGetAllCategoryParams) => {
  return useQuery({
    ...getQueryOptionsAllCategory(params.optionParams),
    ...params.queryConfig,
  });
};

// create category

type CreateCategoryParams = {
  mutationConfig?: MutationConfig<typeof createCategory>;
};

export const useCreateCategory = (params: CreateCategoryParams = {}) => {
  return useMutation({
    mutationFn: createCategory,
    ...params.mutationConfig,
  });
};

// update category

type UpdateCategoryParams = {
  mutationConfig?: MutationConfig<typeof updateCategory>;
};

export const useUpdateCategory = (params: UpdateCategoryParams = {}) => {
  return useMutation({
    mutationFn: updateCategory,
    ...params.mutationConfig,
  });
};

// delete category

type DeleteCategoryParams = {
  mutationConfig?: MutationConfig<typeof deleteCategory>;
};

export const useDeleteCategory = (params: DeleteCategoryParams = {}) => {
  return useMutation({
    mutationFn: deleteCategory,
    ...params.mutationConfig,
  });
};
