import type { ApiResponse } from "@/lib/types/api.type";
import type {
  CreateTransactionDTO,
  TransactionChartData,
  TransactionChartParams,
  TransactionIds,
  TransactionListParams,
  Transactions,
  UpdateTransactionDTO,
} from "@/lib/types/transaction.type";
import { toFormData } from "@/lib/utils/toFormData.utils";
import instance from "../axios";

// dikirim sebagai form data karena bisa membawa file receipt
// timeout lebih lama, karena backend meng-upload receipt nya dulu
const formDataConfig = {
  headers: { "Content-Type": "multipart/form-data" },
  timeout: 60000,
};

const toTransactionFormData = (dto: UpdateTransactionDTO) =>
  toFormData({
    ...dto,
    amount: dto.amount?.toString(),
    transactionAt: dto.transactionAt?.toString(),
    tags: dto.tags?.join(","),
  });

// get all transactions
export const getAllTransactions = async (
  params: TransactionListParams,
): Promise<ApiResponse<Transactions[]>> => {
  const res = await instance.get<ApiResponse<Transactions[]>>(
    "/transaction/datatable",
    { params },
  );
  return res.data;
};

// get data grafik
export const getTransactionChart = async (
  params: TransactionChartParams,
): Promise<ApiResponse<TransactionChartData>> => {
  const res = await instance.get<ApiResponse<TransactionChartData>>(
    "/transaction/chart",
    { params },
  );
  return res.data;
};

// create transaction
export const createTransaction = async ({
  dto,
  accountId,
}: {
  dto: CreateTransactionDTO;
  accountId: string;
}): Promise<ApiResponse<Transactions>> => {
  const res = await instance.post<ApiResponse<Transactions>>(
    "/transaction",
    toTransactionFormData(dto),
    { ...formDataConfig, params: { accountId } },
  );
  return res.data;
};

// update transaction
export const updateTransaction = async ({
  dto,
  ids,
}: {
  dto: UpdateTransactionDTO;
  ids: TransactionIds;
}): Promise<ApiResponse<Transactions>> => {
  const res = await instance.patch<ApiResponse<Transactions>>(
    "/transaction",
    toTransactionFormData(dto),
    { ...formDataConfig, params: ids },
  );
  return res.data;
};

// delete transaction, masih bisa dikembalikan dengan restore
export const deleteTransaction = async (
  ids: TransactionIds,
): Promise<ApiResponse<Transactions>> => {
  const res = await instance.delete<ApiResponse<Transactions>>("/transaction", {
    params: ids,
  });
  return res.data;
};

// restore transaction
export const restoreTransaction = async (
  ids: TransactionIds,
): Promise<ApiResponse<Transactions>> => {
  const res = await instance.patch<ApiResponse<Transactions>>(
    "/transaction/restore",
    undefined, // tidak ada body, null akan ditolak backend
    { params: ids },
  );
  return res.data;
};

// delete receipt
export const deleteReceipt = async (
  ids: TransactionIds,
): Promise<ApiResponse<Transactions>> => {
  const res = await instance.delete<ApiResponse<Transactions>>(
    "/transaction/receipt",
    { params: ids },
  );
  return res.data;
};
