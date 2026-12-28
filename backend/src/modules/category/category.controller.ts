import { catchAllErrors } from "@/lib/utils/error.utils";
import responseUtils from "@/lib/utils/response.utils";
import { Request, Response } from "express";
import categoryService from "./category.service";
import {
  CreateCategoryDTO,
  UpdateCategoryDTO,
} from "@/lib/types/category.type";
import { CategoryOptionParams } from "@/lib/types/params.type";

const categoryController = {
  // get one category
  async getOneCategory(req: Request, res: Response) {
    const id = req.params.id;
    if (!id) return responseUtils.error(res, 400, "category id is required!");
    const userId = req.userId;
    if (!userId)
      return responseUtils.error(
        res,
        400,
        "user id is required!,unauthorized!",
      );
    try {
      const dto = await categoryService.findById(id.toString(), userId);
      return responseUtils.success(
        res,
        200,
        "category founded successfully!",
        dto,
      );
    } catch (err) {
      return catchAllErrors(res, err);
    }
  },

  // get all category
  async getAllCategory(req: Request, res: Response) {
    const userId = req.userId;
    if (!userId)
      return responseUtils.error(
        res,
        400,
        "user id is required!,unauthorized!",
      );
    const categoryParam = req.validatedQuery as CategoryOptionParams;
    try {
      const dto = await categoryService.findByUserId(categoryParam, userId);
      return responseUtils.success(
        res,
        200,
        "category founded successfully!",
        dto.data,
        null,
        dto.meta,
      );
    } catch (err) {
      return catchAllErrors(res, err);
    }
  },

  // create category
  async createCategory(req: Request, res: Response) {
    const { name, type, iconName, colorName } =
      req.validatedBody as CreateCategoryDTO;
    if (!name || !type || !iconName || !colorName)
      return responseUtils.error(res, 400, "all data is required!");
    const userId = req.userId;
    if (!userId)
      return responseUtils.error(
        res,
        400,
        "user id is required!,unauthorized!",
      );
    try {
      const dto = await categoryService.create(
        { name, type, iconName, colorName },
        userId,
      );
      return responseUtils.success(
        res,
        201,
        "category created successfully",
        dto,
      );
    } catch (err) {
      return catchAllErrors(res, err);
    }
  },

  // update category
  async updateCategory(req: Request, res: Response) {
    const { name, type, iconName, colorName } =
      req.validatedBody as UpdateCategoryDTO;
    if (!name && !type && !iconName && !colorName)
      return responseUtils.error(res, 400, "one data must be required!");
    const id = req.params.id;
    if (!id) return responseUtils.error(res, 400, "category id is required!");
    const userId = req.userId;
    if (!userId)
      return responseUtils.error(
        res,
        400,
        "user id is required!,unauthorized!",
      );
    try {
      const dto = await categoryService.updateById(
        { name, type, iconName, colorName },
        id.toString(),
        userId,
      );
      return responseUtils.success(
        res,
        200,
        "category updated successfuly",
        dto,
      );
    } catch (err) {
      return catchAllErrors(res, err);
    }
  },

  // delete category
  async deleteCategory(req: Request, res: Response) {
    const id = req.params.id;
    if (!id) return responseUtils.error(res, 400, "category id is required!");
    const userId = req.userId;
    if (!userId)
      return responseUtils.error(
        res,
        400,
        "user id is required!,unauthorized!",
      );
    try {
      const dto = await categoryService.deleteById(id.toString(), userId);
      return responseUtils.success(
        res,
        200,
        "category deleted successfully",
        dto,
      );
    } catch (err) {
      return catchAllErrors(res, err);
    }
  },
};

export default categoryController;
