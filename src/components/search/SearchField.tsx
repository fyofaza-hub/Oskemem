import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { Input } from "@/components/ui/Field";
import { tr } from "@/i18n/runtime";
import { cn } from "@/lib/utils";

type SearchFieldProps = Omit<ComponentPropsWithoutRef<typeof Input>, "type" | "placeholder" | "leadingIcon" | "aria-label"> & {
  "aria-label": string;
};

export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  { className, trailing, ...props },
  ref,
) {
  return (
    <Input
      {...props}
      ref={ref}
      type="search"
      autoComplete="off"
      placeholder={tr("Поиск…")}
      leadingIcon="search"
      trailing={trailing}
      className={cn("search-control", trailing && "search-custom-clear", className)}
    />
  );
});
