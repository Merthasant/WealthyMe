import type {
  Tags,
  CreateTagDTO,
  UpdateTagDTO,
} from "@/lib/types/tag.type";
import type { ApiResponse } from "@/lib/types/api.type";
import instance from "../axios";
import type { BaseOptionParams } from "@/lib/types/options-param";

// create tag
export const createTag = async (
  dto: CreateTagDTO,
): Promise<ApiResponse<Tags>> => {
  const res = await instance.post<ApiResponse<Tags>>("/tag", dto);
  return res.data;
};

// get all tags
export const getAllTags = async (
  params: BaseOptionParams,
): Promise<ApiResponse<Tags[]>> => {
  const res = await instance.get<ApiResponse<Tags[]>>("/tag", {
    params,
  });
  return res.data;
};

// update tag
export const updateTag = async ({
  dto,
  id,
}: {
  dto: UpdateTagDTO;
  id: string;
}): Promise<ApiResponse<Tags>> => {
  const res = await instance.patch<ApiResponse<Tags>>(
    `/tag/${id}`,
    dto,
  );
  return res.data;
};

// delete tag
export const deleteTag = async (
  id: string,
): Promise<ApiResponse<Tags>> => {
  const res = await instance.delete<ApiResponse<Tags>>(`/tag/${id}`);
  return res.data;
};
