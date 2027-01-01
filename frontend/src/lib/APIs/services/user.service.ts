import type { ApiResponse } from "@/lib/types/api.type";
import type { BaseOptionParams } from "@/lib/types/options-param";
import type {
  CreateUserInput,
  UpdateUserInput,
  User,
} from "@/lib/types/user.type";
import instance from "../axios";

// semua endpoint ini khusus admin

// create user
export const createUser = async (
  dto: CreateUserInput,
): Promise<ApiResponse<User>> => {
  const res = await instance.post<ApiResponse<User>>("/user", dto);
  return res.data;
};

// get all users
export const getAllUsers = async (
  params: BaseOptionParams,
): Promise<ApiResponse<User[]>> => {
  const res = await instance.get<ApiResponse<User[]>>("/user", { params });
  return res.data;
};

// update user
export const updateUser = async ({
  dto,
  id,
}: {
  dto: UpdateUserInput;
  id: string;
}): Promise<ApiResponse<User>> => {
  const res = await instance.patch<ApiResponse<User>>(`/user/${id}`, dto);
  return res.data;
};

// delete user
export const deleteUser = async (id: string): Promise<ApiResponse<User>> => {
  const res = await instance.delete<ApiResponse<User>>(`/user/${id}`);
  return res.data;
};
