import TagCard from "@/components/molecules/tag/tag-card";
import DataContainer from "@/components/molecules/data-container.molecule";
import type { Tags } from "@/lib/types/tag.type";

interface TagDataContainerProps {
  isLoading: boolean;
  isError: boolean;
  tagsData: Tags[];
  onRetry: () => void;
}

export default function TagDataContainer({
  isLoading,
  isError,
  tagsData,
  onRetry,
}: TagDataContainerProps) {
  return (
    <DataContainer
      isLoading={isLoading}
      isError={isError}
      isEmpty={tagsData.length === 0}
      errorMessage="Your tags couldn't be loaded."
      emptyMessage="No tags found. Create one or change the filters."
      onRetry={onRetry}
    >
      {tagsData.map((item) => (
        <TagCard key={item.id} data={item} />
      ))}
    </DataContainer>
  );
}
