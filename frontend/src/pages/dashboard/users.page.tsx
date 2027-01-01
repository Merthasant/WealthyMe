import Pagination from "@/components/molecules/pagination.molecule";
import UserDataContainer from "@/components/organisms/user/user-data-container";
import UserFilters from "@/components/organisms/user/user-filters";
import { useGetAllUser } from "@/lib/queries/user.query";
import {
  getNumberParam,
  getSortByParam,
  getSortOrderParam,
} from "@/lib/utils/get-params.utils";
import { useSearchParams } from "react-router-dom";

// khusus admin, dijaga oleh AdminRoute
export default function UsersPage() {
  const [searchParams] = useSearchParams();

  // query params
  const page = getNumberParam(searchParams, "page", 1);
  const limit = getNumberParam(searchParams, "limit", 25);
  const search = searchParams.get("search") ?? "";
  const sortBy = getSortByParam(searchParams, "updatedAt");
  const sortOrder = getSortOrderParam(searchParams, "desc");

  const optionParams = { page, limit, search, sortBy, sortOrder };

  // get all users data
  const { data, isLoading, isError, refetch } = useGetAllUser({
    optionParams,
  });

  return (
    <section className="flex flex-col px-4 divide-y divide-accent group-has-data-[collapsible=icon]/sidebar-wrapper:py-4">
      <UserFilters optionParams={optionParams} />

      <UserDataContainer
        usersData={data?.data ?? []}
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
