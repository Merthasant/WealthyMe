import accessMiddleware from "@/middlewares/access.middleware";
import express from "express";
import transactionController from "./transaction.controller";
import { upload } from "@/middlewares/multer.middleware";
import validationMiddleware from "@/middlewares/validation.middleware";
import {
  transactionChartOptionSchema,
  transactionIdQuerySchema,
  transactionOptionSchema,
} from "@/lib/types/params.type";
import {
  createTransactionSchema,
  updateTransactionSchema,
} from "@/lib/types/transaction.type";

const router = express.Router();

router.get(
  "/",
  accessMiddleware.verifyUser,
  validationMiddleware.validateQuery(transactionIdQuerySchema),
  transactionController.getOneTransaction,
);
router.get(
  "/datatable",
  accessMiddleware.verifyUser,
  validationMiddleware.validateQuery(transactionOptionSchema),
  transactionController.getTransactionDataTable,
);
router.get(
  "/chart",
  accessMiddleware.verifyUser,
  validationMiddleware.validateQuery(transactionChartOptionSchema),
  transactionController.getTransactionChart,
);
router.post(
  "/",
  accessMiddleware.verifyUser,
  upload.single("receipt"),
  validationMiddleware.validateQuery(transactionIdQuerySchema),
  validationMiddleware.validateBody(createTransactionSchema),
  transactionController.createTransaction,
);
router.patch(
  "/",
  accessMiddleware.verifyUser,
  upload.single("receipt"),
  validationMiddleware.validateQuery(transactionIdQuerySchema),
  validationMiddleware.validateBody(updateTransactionSchema),
  transactionController.updateTransaction,
);
router.delete(
  "/receipt",
  accessMiddleware.verifyUser,
  validationMiddleware.validateQuery(transactionIdQuerySchema),
  transactionController.deleteReceiptOnly,
);
router.delete(
  "/",
  accessMiddleware.verifyUser,
  validationMiddleware.validateQuery(transactionIdQuerySchema),
  transactionController.deleteTransaction,
);
router.patch(
  "/restore",
  accessMiddleware.verifyUser,
  validationMiddleware.validateQuery(transactionIdQuerySchema),
  transactionController.restoreTransaction,
);
router.delete(
  "/permanent",
  accessMiddleware.verifyUser,
  validationMiddleware.validateQuery(transactionIdQuerySchema),
  transactionController.deletePermanentTransaction,
);

export default router;
