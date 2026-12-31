import Pagination from "@/components/molecules/pagination.molecule";
import CategoryDataContainer from "@/components/organisms/category/category-data-container";
import CategoryFilters from "@/components/organisms/category/category-filters";
import { useGetAllCategory } from "@/lib/queries/category.query";
import {
  getCategoryTypeParam,
  getNumberParam,
  getSortByParam,
  getSortOrderParam,
} from "@/lib/utils/get-params.utils";
import { useSearchParams } from "react-router-dom";

export default function CategoriesPage() {
  const [searchParams] = useSearchParams();

  // query params
  const page = getNumberParam(searchParams, "page", 1);
  const limit = getNumberParam(searchParams, "limit", 25);
  const search = searchParams.get("search") ?? "";
  const sortBy = getSortByParam(searchParams, "updatedAt");
  const sortOrder = getSortOrderParam(searchParams, "desc");
  const type = getCategoryTypeParam(searchParams, "all");

  const optionParams = { page, limit, search, sortBy, sortOrder, type };

  // get all categories data
  const { data, isLoading, isError, refetch } = useGetAllCategory({
    optionParams,
  });

  return (
    <section className="flex flex-col px-4 divide-y divide-accent group-has-data-[collapsible=icon]/sidebar-wrapper:py-4">
      <CategoryFilters optionParams={optionParams} />

      <CategoryDataContainer
        categoriesData={data?.data ?? []}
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
