"use client";
import { Autocomplete as Primitive } from "@base-ui/react/autocomplete";
import { IconX } from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import {
  field,
  fieldText,
  focus,
  focusWithin,
  item,
  itemBox,
  itemGround,
  popup,
} from "@/registry/paradise/lib/look";
import { Glide } from "@/registry/paradise/lib/motion";

/** Free text with help: what is typed counts, the list only suggests. */
export const Autocomplete = Primitive.Root;
export function AutocompleteInput({
  className,
  icon,
  ...props
}: Primitive.Input.Props & { icon?: React.ReactNode }) {
  return (
    <Primitive.InputGroup
      data-slot="autocomplete-input"
      className={cn(
        field,
        fieldText,
        focusWithin,
        "flex h-(--h-md) w-full min-w-0 items-center gap-2 pr-1.5 pl-(--pad-field) [&>svg]:size-4.5 [&>svg]:shrink-0 [&>svg]:text-muted-foreground",
        className,
      )}
    >
      {icon}
      <Primitive.Input
        data-control=""
        className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
        {...props}
      />
      <Primitive.Clear
        aria-label="Clear"
        className={cn(
          "flex size-[calc(var(--h-sm)*0.85)] shrink-0 cursor-pointer items-center justify-center rounded-(--r-item) text-muted-foreground hover:bg-accent pointer-coarse:size-9 [&_svg]:size-4.5",
          focus,
        )}
      >
        <IconX aria-hidden />
      </Primitive.Clear>
    </Primitive.InputGroup>
  );
}
export function AutocompleteContent<Item>({
  className,
  children,
  ...props
}: Omit<Primitive.Popup.Props, "children"> & {
  children: React.ReactNode | ((item: Item, index: number) => React.ReactNode);
}) {
  return (
    <Primitive.Portal>
      <Primitive.Positioner sideOffset={6} className="isolate z-50 outline-none data-empty:hidden">
        <Primitive.Popup
          data-slot="autocomplete-content"
          className={cn(
            popup,
            "w-(--anchor-width) max-w-(--available-width) data-empty:hidden",
            className,
          )}
          {...props}
        >
          <Primitive.List
            className={cn(
              itemBox,
              "max-h-[min(var(--available-height),18rem)] scroll-py-1 overflow-y-auto overscroll-contain p-1",
            )}
          >
            {typeof children === "function" ? (
              <Primitive.Collection>{children}</Primitive.Collection>
            ) : (
              children
            )}
            <Glide list to="[data-highlighted]" className={itemGround} />
          </Primitive.List>
        </Primitive.Popup>
      </Primitive.Positioner>
    </Primitive.Portal>
  );
}
export function AutocompleteItem({ className, ...props }: Primitive.Item.Props) {
  return (
    <Primitive.Item data-slot="autocomplete-item" className={cn(item, className)} {...props} />
  );
}
