import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ChildrenProps } from "@/lib/types/components.type";
import { cn } from "@/lib/utils";

interface DataContainerProps extends ChildrenProps {
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  errorMessage: string;
  emptyMessage: string;
  skeletonClassName?: string;
  onRetry: () => void;
}

// children hanya tampil kalau datanya ada, sisanya loading, error atau kosong
export default function DataContainer({
  isLoading,
  isError,
  isEmpty,
  errorMessage,
  emptyMessage,
  skeletonClassName,
  onRetry,
  children,
}: DataContainerProps) {
  if (isLoading)
    return (
      <Container>
        <DataGrid>
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className={cn("h-44", skeletonClassName)} />
          ))}
        </DataGrid>
      </Container>
    );

  if (isError)
    return (
      <Container>
        <div className="flex flex-col items-center gap-3 py-16 text-sm">
          <p>{errorMessage}</p>
          <Button type="button" variant={"outline"} onClick={onRetry}>
            Try again
          </Button>
        </div>
      </Container>
    );

  if (isEmpty)
    return (
      <Container>
        <p className="py-16 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </p>
      </Container>
    );

  return (
    <Container>
      <DataGrid>{children}</DataGrid>
    </Container>
  );
}

const Container = ({ children }: ChildrenProps) => {
  return (
    <section className="group-has-data-[collapsible=icon]/sidebar-wrapper:min-h-[79vh] min-h-[76vh] px-4 py-6 overflow-y-auto scrollbar-thin scrollbar-thumb-rounded scrollbar-thumb-primary/20 scrollbar-track-transparent">
      {children}
    </section>
  );
};

const DataGrid = ({ children }: ChildrenProps) => {
  return (
    <section className="grid grid-cols-1 group-has-data-[collapsible=icon]/sidebar-wrapper:sm:grid-cols-2 group-has-data-[collapsible=icon]/sidebar-wrapper:lg:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-4">
      {children}
    </section>
  );
};
