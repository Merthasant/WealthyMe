import { useGetAllAccount } from "@/lib/queries/account.query";
import { getDaysAgo } from "@/lib/utils/date-input.utils";
import { getDateParam } from "@/lib/utils/get-params.utils";
import { useSearchParams } from "react-router-dom";

// account dan rentang tanggal yang dipilih di TransactionScope
// dipakai di halaman transaction dan dashboard
export const useTransactionScope = () => {
  const [searchParams] = useSearchParams();

  const from = getDateParam(searchParams, "from", getDaysAgo(30));
  const to = getDateParam(searchParams, "to", getDaysAgo(0));

  // get all accounts data untuk pilihan account
  const accountQuery = useGetAllAccount({
    optionParams: {
      page: 1,
      limit: 100,
      search: "",
      sortBy: "createdAt",
      sortOrder: "asc",
      type: "all",
    },
  });
  const accounts = accountQuery.data?.data ?? [];

  // account di URL, kalau tidak ada memakai account pertama
  const accountIdParam = searchParams.get("accountId");
  const account =
    accounts.find((item) => item.id === accountIdParam) ?? accounts[0];

  return { accountQuery, accounts, account, from, to };
};
