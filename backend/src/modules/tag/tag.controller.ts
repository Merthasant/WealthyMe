import { catchAllErrors } from "@/lib/utils/error.utils";
import responseUtils from "@/lib/utils/response.utils";
import { Request, Response } from "express";
import tagService from "./tag.service";
import { CreateTagDTO, UpdateTagDTO } from "@/lib/types/tag.type";
import { BaseOptionParams } from "@/lib/types/params.type";

const tagController = {
  // get all tag
  async getAllTag(req: Request, res: Response) {
    const userId = req.userId;
    if (!userId)
      return responseUtils.error(
        res,
        400,
        "user id is required!,unauthorized!",
      );
    const tagParam = req.validatedQuery as BaseOptionParams;
    try {
      const dto = await tagService.findByUserId(tagParam, userId);
      return responseUtils.success(
        res,
        200,
        "tag found successfully!",
        dto.data,
        null,
        dto.meta,
      );
    } catch (err) {
      return catchAllErrors(res, err);
    }
  },

  // create tag
  async createTag(req: Request, res: Response) {
    const tagBody = req.validatedBody as CreateTagDTO;
    const userId = req.userId;
    if (!userId)
      return responseUtils.error(
        res,
        400,
        "user id is required!,unauthorized!",
      );
    try {
      const dto = await tagService.create(tagBody, userId);
      return responseUtils.success(
        res,
        201,
        "tag created successfully",
        dto,
      );
    } catch (err) {
      return catchAllErrors(res, err);
    }
  },

  // update tag
  async updateTag(req: Request, res: Response) {
    const tagBody = req.validatedBody as UpdateTagDTO;
    if (Object.keys(tagBody).length === 0)
      return responseUtils.error(res, 400, "one data must be required!");
    const id = req.params.id;
    if (!id) return responseUtils.error(res, 400, "tag id is required!");
    const userId = req.userId;
    if (!userId)
      return responseUtils.error(
        res,
        400,
        "user id is required!,unauthorized!",
      );
    try {
      const dto = await tagService.updateById(
        tagBody,
        id.toString(),
        userId,
      );
      return responseUtils.success(
        res,
        200,
        "tag updated successfully",
        dto,
      );
    } catch (err) {
      return catchAllErrors(res, err);
    }
  },

  // delete tag
  async deleteTag(req: Request, res: Response) {
    const id = req.params.id;
    if (!id) return responseUtils.error(res, 400, "tag id is required!");
    const userId = req.userId;
    if (!userId)
      return responseUtils.error(
        res,
        400,
        "user id is required!,unauthorized!",
      );
    try {
      const dto = await tagService.deleteById(id.toString(), userId);
      return responseUtils.success(
        res,
        200,
        "tag deleted successfully",
        dto,
      );
    } catch (err) {
      return catchAllErrors(res, err);
    }
  },
};

export default tagController;
