import Pagination from "@/components/molecules/pagination.molecule";
import AccountDataContainer from "@/components/organisms/account/account-data-container";
import AccountFilters from "@/components/organisms/account/account-filters";
import { useGetAllAccount } from "@/lib/queries/account.query";
import {
  getAccountSoryByParam,
  getAccountTypeParam,
  getNumberParam,
  getSortOrderParam,
} from "@/lib/utils/get-params.utils";
import { useSearchParams } from "react-router-dom";

export default function AccountPage() {
  const [searchParams] = useSearchParams();

  // query params
  const page = getNumberParam(searchParams, "page", 1);
  const limit = getNumberParam(searchParams, "limit", 25);
  const search = searchParams.get("search") ?? "";
  const sortBy = getAccountSoryByParam(searchParams, "updatedAt");
  const sortOrder = getSortOrderParam(searchParams, "desc");
  const type = getAccountTypeParam(searchParams, "all");

  const optionParams = { page, limit, search, sortBy, sortOrder, type };

  // get all accounts data
  const { data, isLoading, isError, refetch } = useGetAllAccount({
    optionParams,
  });

  return (
    <section className="flex flex-col px-4 divide-y divide-accent group-has-data-[collapsible=icon]/sidebar-wrapper:py-4">
      <AccountFilters optionParams={optionParams} />

      <AccountDataContainer
        accountsData={data?.data ?? []}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
      />

      <Pagination
        page={page}
        limit={limit}
        totalPages={data?.meta?.totalPages ?? 1}
      />
    </section>
  );
}
