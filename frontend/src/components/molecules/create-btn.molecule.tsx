import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { Plus } from "lucide-react";
import type { ComponentProps } from "react";

interface CreateBtnProps extends ComponentProps<"button"> {
  label: string;
}

// di mobile jadi tombol bulat di pojok kanan bawah
// ...props wajib diteruskan, karena dipakai PopUpInput untuk membuka popup
export default function CreateBtn({ label, ...props }: CreateBtnProps) {
  const isMobile = useIsMobile();

  if (isMobile)
    return (
      <Button
        className="fixed right-5 bottom-5 h-16 w-16 hover:w-fit hover:px-4 group rounded-full z-40 transition-all"
        aria-label={label}
        {...props}
      >
        <span className="flex items-center gap-1 ">
          <Plus className="size-7" />
          <p className="hidden group-hover:block text-xl">Create</p>
        </span>
      </Button>
    );

  return (
    <Button
      className="col-span-12 group-has-data-[collapsible=icon]/sidebar-wrapper:lg:col-span-2 w-fit h-fit justify-self-end xl:col-span-2 lg:place-items-start px-4 py-2 mt-auto"
      {...props}
    >
      <span className="flex items-center gap-1">
        <Plus />
        <p>{label}</p>
      </span>
    </Button>
  );
}
