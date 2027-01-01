import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";
import {
  createTag,
  deleteTag,
  getAllTags,
  updateTag,
} from "../APIs/services/tag.service";
import type { MutationConfig, QueryConfig } from "../types/query.type";
import type { BaseOptionParams } from "../types/options-param";

// awalan semua query tag, dipakai untuk refresh semua data tag sekaligus
export const tagQueryKey = ["tag"];

// get all tag

export const getQueryKeyAllTag = ({
  page,
  limit,
  search,
  sortBy,
  sortOrder,
}: BaseOptionParams) => [
  ...tagQueryKey,
  "all",
  page,
  limit,
  search,
  sortBy,
  sortOrder,
];

const getQueryOptionsAllTag = (params: BaseOptionParams) => {
  return queryOptions({
    queryKey: getQueryKeyAllTag(params),
    queryFn: () => getAllTags(params),
  });
};

type UseGetAllTagParams = {
  queryConfig?: QueryConfig<typeof getQueryOptionsAllTag>;
  optionParams: BaseOptionParams;
};

export const useGetAllTag = (params: UseGetAllTagParams) => {
  return useQuery({
    ...getQueryOptionsAllTag(params.optionParams),
    ...params.queryConfig,
  });
};

// create tag

type CreateTagParams = {
  mutationConfig?: MutationConfig<typeof createTag>;
};

export const useCreateTag = (params: CreateTagParams = {}) => {
  return useMutation({
    mutationFn: createTag,
    ...params.mutationConfig,
  });
};

// update tag

type UpdateTagParams = {
  mutationConfig?: MutationConfig<typeof updateTag>;
};

export const useUpdateTag = (params: UpdateTagParams = {}) => {
  return useMutation({
    mutationFn: updateTag,
    ...params.mutationConfig,
  });
};

// delete tag

type DeleteTagParams = {
  mutationConfig?: MutationConfig<typeof deleteTag>;
};

export const useDeleteTag = (params: DeleteTagParams = {}) => {
  return useMutation({
    mutationFn: deleteTag,
    ...params.mutationConfig,
  });
};
