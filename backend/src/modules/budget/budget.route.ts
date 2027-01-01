import accessMiddleware from "@/middlewares/access.middleware";
import express from "express";
import budgetController from "./budget.controller";
import validationMiddleware from "@/middlewares/validation.middleware";
import {
  createBudgetSchema,
  updateBudgetSchema,
} from "@/lib/types/budget.type";
import { baseOptionSchema } from "@/lib/types/params.type";

const router = express.Router();

router.get("/:id", accessMiddleware.verifyUser, budgetController.getOneBudget);
router.get(
  "/",
  accessMiddleware.verifyUser,
  validationMiddleware.validateQuery(baseOptionSchema),
  budgetController.getAllBudget,
);
router.post(
  "/",
  accessMiddleware.verifyUser,
  validationMiddleware.validateBody(createBudgetSchema),
  budgetController.createBudget,
);
router.patch(
  "/:id",
  accessMiddleware.verifyUser,
  validationMiddleware.validateBody(updateBudgetSchema),
  budgetController.updateBudget,
);
router.delete(
  "/:id",
  accessMiddleware.verifyUser,
  budgetController.deleteBudget,
);

export default router;
