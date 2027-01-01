import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";
import {
  createUser,
  deleteUser,
  getAllUsers,
  updateUser,
} from "../APIs/services/user.service";
import type { BaseOptionParams } from "../types/options-param";
import type { MutationConfig, QueryConfig } from "../types/query.type";

// awalan semua query user, dipakai untuk refresh semua data user sekaligus
export const userQueryKey = ["user"];

// get all user

export const getQueryKeyAllUser = ({
  page,
  limit,
  search,
  sortBy,
  sortOrder,
}: BaseOptionParams) => [
  ...userQueryKey,
  "all",
  page,
  limit,
  search,
  sortBy,
  sortOrder,
];

const getQueryOptionsAllUser = (params: BaseOptionParams) => {
  return queryOptions({
    queryKey: getQueryKeyAllUser(params),
    queryFn: () => getAllUsers(params),
  });
};

type UseGetAllUserParams = {
  queryConfig?: QueryConfig<typeof getQueryOptionsAllUser>;
  optionParams: BaseOptionParams;
};

export const useGetAllUser = (params: UseGetAllUserParams) => {
  return useQuery({
    ...getQueryOptionsAllUser(params.optionParams),
    ...params.queryConfig,
  });
};

// create user

type CreateUserParams = {
  mutationConfig?: MutationConfig<typeof createUser>;
};

export const useCreateUser = (params: CreateUserParams = {}) => {
  return useMutation({
    mutationFn: createUser,
    ...params.mutationConfig,
  });
};

// update user

type UpdateUserParams = {
  mutationConfig?: MutationConfig<typeof updateUser>;
};

export const useUpdateUser = (params: UpdateUserParams = {}) => {
  return useMutation({
    mutationFn: updateUser,
    ...params.mutationConfig,
  });
};

// delete user

type DeleteUserParams = {
  mutationConfig?: MutationConfig<typeof deleteUser>;
};

export const useDeleteUser = (params: DeleteUserParams = {}) => {
  return useMutation({
    mutationFn: deleteUser,
    ...params.mutationConfig,
  });
};
