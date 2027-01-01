import { TableCell, TableRow } from "@/components/ui/table";
import type { User } from "@/lib/types/user.type";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import { format } from "date-fns";
import DeleteUserBtn from "./delete-user-btn";
import EditUserBtn from "./edit-user-btn";

interface UserRowProps {
  data: User;
}

export default function UserRow({ data }: UserRowProps) {
  const ownId = useAuthStore((s) => s.id);
  const isOwnAccount = data.id === ownId;

  return (
    <TableRow>
      <TableCell className="w-full max-w-0">
        <p className="text-sm font-bold truncate">
          {data.name}
          {isOwnAccount && (
            <span className="font-normal text-muted-foreground"> (you)</span>
          )}
        </p>
        <p className="text-muted-foreground truncate">{data.email}</p>
      </TableCell>
      <TableCell>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-xs font-medium",
            data.role === "admin"
              ? "bg-primary/20 text-primary"
              : "bg-muted text-muted-foreground",
          )}
        >
          {data.role}
        </span>
      </TableCell>
      <TableCell className="hidden sm:table-cell text-muted-foreground">
        {format(new Date(data.createdAt), "d MMM yyyy")}
      </TableCell>
      <TableCell>
        <div className="flex justify-end">
          <EditUserBtn data={data} isOwnAccount={isOwnAccount} />
          <DeleteUserBtn data={data} isOwnAccount={isOwnAccount} />
        </div>
      </TableCell>
    </TableRow>
  );
}
