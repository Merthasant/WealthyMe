import CategoryCard from "@/components/molecules/category/category-card";
import DataContainer from "@/components/molecules/data-container.molecule";
import type { Categories } from "@/lib/types/category.type";

interface CategoryDataContainerProps {
  isLoading: boolean;
  isError: boolean;
  categoriesData: Categories[];
  onRetry: () => void;
}

export default function CategoryDataContainer({
  isLoading,
  isError,
  categoriesData,
  onRetry,
}: CategoryDataContainerProps) {
  return (
    <DataContainer
      isLoading={isLoading}
      isError={isError}
      isEmpty={categoriesData.length === 0}
      errorMessage="Your categories couldn't be loaded."
      emptyMessage="No categories found. Create one or change the filters."
      skeletonClassName="h-18"
      onRetry={onRetry}
    >
      {categoriesData.map((item) => (
        <CategoryCard key={item.id} data={item} />
      ))}
    </DataContainer>
  );
}
