import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  createUserFormSchema,
  editUserFormSchema,
  type CreateUserInput,
} from "@/lib/types/user.type";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

interface UserFormProps {
  defaultValues: CreateUserInput;
  // saat edit, password boleh dikosongkan
  isEdit?: boolean;
  // admin tidak bisa mengubah role-nya sendiri
  isOwnAccount?: boolean;
  submitLabel: string;
  isPending: boolean;
  errorMessage?: string;
  onSubmit: (data: CreateUserInput) => void;
  onCancel: () => void;
}

// dipakai untuk create dan edit user
export default function UserForm({
  defaultValues,
  isEdit = false,
  isOwnAccount = false,
  submitLabel,
  isPending,
  errorMessage,
  onSubmit,
  onCancel,
}: UserFormProps) {
  const isMobile = useIsMobile();

  const form = useForm<CreateUserInput>({
    resolver: zodResolver(isEdit ? editUserFormSchema : createUserFormSchema),
    defaultValues,
  });

  return (
    <form
      className="p-4 overflow-y-auto max-h-[75vh]"
      onSubmit={form.handleSubmit((data) => onSubmit(data))}
    >
      <FieldSet>
        <FieldGroup>
          <Controller
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="user-name">Name</FieldLabel>
                <Input
                  {...field}
                  id="user-name"
                  placeholder="e.g. Budi Santoso"
                  autoComplete="off"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="user-email">Email</FieldLabel>
                <Input
                  {...field}
                  id="user-email"
                  type="email"
                  placeholder="e.g. budi@example.com"
                  autoComplete="off"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="role"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="user-role">Role</FieldLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={isOwnAccount}
                >
                  <SelectTrigger id="user-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
                {isOwnAccount && (
                  <FieldDescription>
                    You can't change your own role.
                  </FieldDescription>
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="password"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="user-password">
                  {isEdit ? "New Password" : "Password"}
                </FieldLabel>
                {/* new-password: supaya browser tidak mengisi password admin */}
                <Input
                  {...field}
                  id="user-password"
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={fieldState.invalid}
                />
                {isEdit && (
                  <FieldDescription>
                    Leave empty to keep the current password.
                  </FieldDescription>
                )}
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="confPassword"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="user-conf-password">
                  Confirm Password
                </FieldLabel>
                <Input
                  {...field}
                  id="user-conf-password"
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          {errorMessage && <FieldError>{errorMessage}</FieldError>}

          <Field>
            {/* di mobile tombol cancel sudah ada di PopUpInput */}
            {!isMobile && (
              <Button type="button" variant={"outline"} onClick={onCancel}>
                Cancel
              </Button>
            )}
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : submitLabel}
            </Button>
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  );
}
