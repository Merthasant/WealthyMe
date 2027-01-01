import DataContainer from "@/components/molecules/data-container.molecule";
import UserRow from "@/components/molecules/user/user-row";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { User } from "@/lib/types/user.type";

interface UserDataContainerProps {
  isLoading: boolean;
  isError: boolean;
  usersData: User[];
  onRetry: () => void;
}

export default function UserDataContainer({
  isLoading,
  isError,
  usersData,
  onRetry,
}: UserDataContainerProps) {
  return (
    <DataContainer
      layout="list"
      isLoading={isLoading}
      isError={isError}
      isEmpty={usersData.length === 0}
      errorMessage="The users couldn't be loaded."
      emptyMessage="No users found. Create one or change the search."
      skeletonClassName="h-12"
      onRetry={onRetry}
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Role</TableHead>
            <TableHead className="hidden sm:table-cell">Joined</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {usersData.map((item) => (
            <UserRow key={item.id} data={item} />
          ))}
        </TableBody>
      </Table>
    </DataContainer>
  );
}
