import accessMiddleware from "@/middlewares/access.middleware";
import express from "express";
import tagController from "./tag.controller";
import validationMiddleware from "@/middlewares/validation.middleware";
import {
  createTagSchema,
  updateTagSchema,
} from "@/lib/types/tag.type";
import { baseOptionSchema } from "@/lib/types/params.type";

const router = express.Router();

router.get(
  "/",
  accessMiddleware.verifyUser,
  validationMiddleware.validateQuery(baseOptionSchema),
  tagController.getAllTag,
);
router.post(
  "/",
  accessMiddleware.verifyUser,
  validationMiddleware.validateBody(createTagSchema),
  tagController.createTag,
);
router.patch(
  "/:id",
  accessMiddleware.verifyUser,
  validationMiddleware.validateBody(updateTagSchema),
  tagController.updateTag,
);
router.delete("/:id", accessMiddleware.verifyUser, tagController.deleteTag);

export default router;
