import Pagination from "@/components/molecules/pagination.molecule";
import TagDataContainer from "@/components/organisms/tag/tag-data-container";
import TagFilters from "@/components/organisms/tag/tag-filters";
import { useGetAllTag } from "@/lib/queries/tag.query";
import {
  getNumberParam,
  getSortByParam,
  getSortOrderParam,
} from "@/lib/utils/get-params.utils";
import { useSearchParams } from "react-router-dom";

export default function TagsPage() {
  const [searchParams] = useSearchParams();

  // query params
  const page = getNumberParam(searchParams, "page", 1);
  const limit = getNumberParam(searchParams, "limit", 25);
  const search = searchParams.get("search") ?? "";
  const sortBy = getSortByParam(searchParams, "updatedAt");
  const sortOrder = getSortOrderParam(searchParams, "desc");

  const optionParams = { page, limit, search, sortBy, sortOrder };

  // get all tags data
  const { data, isLoading, isError, refetch } = useGetAllTag({
    optionParams,
  });

  return (
    <section className="flex flex-col px-4 divide-y divide-accent group-has-data-[collapsible=icon]/sidebar-wrapper:py-4">
      <TagFilters optionParams={optionParams} />

      <TagDataContainer
        tagsData={data?.data ?? []}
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
