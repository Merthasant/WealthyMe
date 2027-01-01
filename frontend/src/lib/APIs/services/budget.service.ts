import type {
  Budgets,
  CreateBudgetDTO,
  UpdateBudgetDTO,
} from "@/lib/types/budget.type";
import type { ApiResponse } from "@/lib/types/api.type";
import instance from "../axios";
import type { BaseOptionParams } from "@/lib/types/options-param";

// create budget
export const createBudget = async (
  dto: CreateBudgetDTO,
): Promise<ApiResponse<Budgets>> => {
  const res = await instance.post<ApiResponse<Budgets>>("/budget", dto);
  return res.data;
};

// get all budgets
export const getAllBudgets = async (
  params: BaseOptionParams,
): Promise<ApiResponse<Budgets[]>> => {
  const res = await instance.get<ApiResponse<Budgets[]>>("/budget", {
    params,
  });
  return res.data;
};

// update budget
export const updateBudget = async ({
  dto,
  id,
}: {
  dto: UpdateBudgetDTO;
  id: string;
}): Promise<ApiResponse<Budgets>> => {
  const res = await instance.patch<ApiResponse<Budgets>>(
    `/budget/${id}`,
    dto,
  );
  return res.data;
};

// delete budget
export const deleteBudget = async (
  id: string,
): Promise<ApiResponse<Budgets>> => {
  const res = await instance.delete<ApiResponse<Budgets>>(`/budget/${id}`);
  return res.data;
};
