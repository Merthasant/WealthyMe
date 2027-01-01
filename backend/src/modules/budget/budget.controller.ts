import { catchAllErrors } from "@/lib/utils/error.utils";
import responseUtils from "@/lib/utils/response.utils";
import { Request, Response } from "express";
import budgetService from "./budget.service";
import { CreateBudgetDTO, UpdateBudgetDTO } from "@/lib/types/budget.type";
import { BaseOptionParams } from "@/lib/types/params.type";

const budgetController = {
  // get one budget
  async getOneBudget(req: Request, res: Response) {
    const id = req.params.id;
    if (!id) return responseUtils.error(res, 400, "budget id is required!");
    const userId = req.userId;
    if (!userId)
      return responseUtils.error(
        res,
        400,
        "user id is required!,unauthorized!",
      );
    try {
      const dto = await budgetService.findById(id.toString(), userId);
      return responseUtils.success(res, 200, "budget found successfully!", dto);
    } catch (err) {
      return catchAllErrors(res, err);
    }
  },

  // get all budget
  async getAllBudget(req: Request, res: Response) {
    const userId = req.userId;
    if (!userId)
      return responseUtils.error(
        res,
        400,
        "user id is required!,unauthorized!",
      );
    const budgetParam = req.validatedQuery as BaseOptionParams;
    try {
      const dto = await budgetService.findByUserId(budgetParam, userId);
      return responseUtils.success(
        res,
        200,
        "budget found successfully!",
        dto.data,
        null,
        dto.meta,
      );
    } catch (err) {
      return catchAllErrors(res, err);
    }
  },

  // create budget
  async createBudget(req: Request, res: Response) {
    const budgetBody = req.validatedBody as CreateBudgetDTO;
    const userId = req.userId;
    if (!userId)
      return responseUtils.error(
        res,
        400,
        "user id is required!,unauthorized!",
      );
    try {
      const dto = await budgetService.create(budgetBody, userId);
      return responseUtils.success(
        res,
        201,
        "budget created successfully",
        dto,
      );
    } catch (err) {
      return catchAllErrors(res, err);
    }
  },

  // update budget
  async updateBudget(req: Request, res: Response) {
    const budgetBody = req.validatedBody as UpdateBudgetDTO;
    if (Object.keys(budgetBody).length === 0)
      return responseUtils.error(res, 400, "one data must be required!");
    const id = req.params.id;
    if (!id) return responseUtils.error(res, 400, "budget id is required!");
    const userId = req.userId;
    if (!userId)
      return responseUtils.error(
        res,
        400,
        "user id is required!,unauthorized!",
      );
    try {
      const dto = await budgetService.updateById(
        budgetBody,
        id.toString(),
        userId,
      );
      return responseUtils.success(
        res,
        200,
        "budget updated successfully",
        dto,
      );
    } catch (err) {
      return catchAllErrors(res, err);
    }
  },

  // delete budget
  async deleteBudget(req: Request, res: Response) {
    const id = req.params.id;
    if (!id) return responseUtils.error(res, 400, "budget id is required!");
    const userId = req.userId;
    if (!userId)
      return responseUtils.error(
        res,
        400,
        "user id is required!,unauthorized!",
      );
    try {
      const dto = await budgetService.deleteById(id.toString(), userId);
      return responseUtils.success(
        res,
        200,
        "budget deleted successfully",
        dto,
      );
    } catch (err) {
      return catchAllErrors(res, err);
    }
  },
};

export default budgetController;
