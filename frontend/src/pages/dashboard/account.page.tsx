import AccountDataContainer from "@/components/organisms/account/account-data-container";
import AccountFilters from "@/components/organisms/account/account-filters";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetAllAccount } from "@/lib/queries/account.query";
import {
  getAccountSoryByParam,
  getAccountTypeParam,
  getNumberParam,
  getSortOrderParam,
} from "@/lib/utils/get-params.utils";
import { useUpdateSearchParams } from "@/lib/utils/set-params.utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSearchParams } from "react-router-dom";

export default function AccountPage() {
  const [searchParams] = useSearchParams();

  // update bulk params
  const updateParams = useUpdateSearchParams();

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

  const totalPages = data?.meta?.totalPages ?? 1;

  return (
    <section className="flex flex-col px-4 divide-y divide-accent group-has-data-[collapsible=icon]/sidebar-wrapper:py-4">
      <AccountFilters optionParams={optionParams} />

      <AccountDataContainer
        accountsData={data?.data ?? []}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
      />

      <div className="flex items-center py-4">
        <div className="flex items-center gap-4">
          <Button
            type="button"
            size={"icon"}
            onClick={() => updateParams({ page: page - 1 })}
            aria-label="Previous page"
            disabled={page <= 1}
          >
            <ChevronLeft />
          </Button>

          <Label>{page}</Label>

          <Button
            type="button"
            size={"icon"}
            onClick={() => updateParams({ page: page + 1 })}
            aria-label="Next page"
            disabled={page >= totalPages}
          >
            <ChevronRight />
          </Button>
        </div>
        <span className="ms-auto flex gap-3 items-center">
          <p className="text-muted-foreground text-sm">Showing</p>
          <Select
            value={limit.toString()}
            onValueChange={(v) => updateParams({ limit: v, page: null })}
          >
            <SelectTrigger className="w-16">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectGroup>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <p className="text-muted-foreground text-sm">entries per page</p>
        </span>
      </div>
    </section>
  );
}
