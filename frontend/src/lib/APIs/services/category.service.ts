import type {
  Categories,
  CreateCategoryDTO,
  UpdateCategoryDTO,
} from "@/lib/types/category.type";
import type { ApiResponse } from "@/lib/types/api.type";
import instance from "../axios";
import type { CategoryOptionParams } from "@/lib/types/options-param";

// create category
export const createCategory = async (
  dto: CreateCategoryDTO,
): Promise<ApiResponse<Categories>> => {
  const res = await instance.post<ApiResponse<Categories>>("/category", dto);
  return res.data;
};

// get all categories
export const getAllCategories = async (
  params: CategoryOptionParams,
): Promise<ApiResponse<Categories[]>> => {
  const res = await instance.get<ApiResponse<Categories[]>>("/category", {
    params,
  });
  return res.data;
};

// update category
export const updateCategory = async ({
  dto,
  id,
}: {
  dto: UpdateCategoryDTO;
  id: string;
}): Promise<ApiResponse<Categories>> => {
  const res = await instance.patch<ApiResponse<Categories>>(
    `/category/${id}`,
    dto,
  );
  return res.data;
};

// delete category
export const deleteCategory = async (
  id: string,
): Promise<ApiResponse<Categories>> => {
  const res = await instance.delete<ApiResponse<Categories>>(`/category/${id}`);
  return res.data;
};
