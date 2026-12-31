import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { IconExternalLink } from "@tabler/icons-react";
import { cn } from "cn";
import { focus } from "@/registry/paradise/lib/look";

type Props = useRender.ComponentProps<"a"> & { external?: boolean; quiet?: boolean };
/** A link in text. Give `render={<RouterLink />}` to go through a router. */
export function Link({
  className,
  render,
  external = false,
  quiet = false,
  children,
  ...props
}: Props) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        className: cn(
          "rounded-[2px] text-link underline decoration-1 underline-offset-4 transition-[text-decoration-color] duration-(--m-fast) hover:decoration-2",
          quiet && "text-foreground decoration-transparent hover:decoration-current",
          focus,
          className,
        ),
        ...(external ? { target: "_blank", rel: "noreferrer" } : {}),
        children: external ? (
          <>
            {children}
            <IconExternalLink
              aria-label="opens a new tab"
              className="ml-1 inline size-[1em] align-[-0.1em]"
            />
          </>
        ) : (
          children
        ),
      },
      props,
    ),
    state: { slot: "link" },
  });
}
