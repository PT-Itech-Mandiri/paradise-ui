import { cn } from "cn";
import type * as React from "react";

/** The parts every page under "Foundations" is made of. */
export function Page({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  children: React.ReactNode;
}) {
  return (
    <article className="mx-auto flex w-full max-w-5xl flex-col gap-14">
      <header>
        <h1 className="m-0 type-title">{title}</h1>
        <p className="mt-2 mb-0 max-w-[62ch] type-lead text-muted-foreground">{lead}</p>
      </header>
      {children}
    </article>
  );
}
export function Part({
  title,
  about,
  end,
  className,
  children,
}: {
  title: string;
  about?: React.ReactNode;
  /** Stands beside the title: a choice for this part. */
  end?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-label={title} className={cn("flex min-w-0 flex-col gap-5", className)}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h2 className="m-0 type-heading">{title}</h2>
          {about && <p className="mt-1 mb-0 max-w-[62ch] text-muted-foreground">{about}</p>}
        </div>
        {end}
      </div>
      {children}
    </section>
  );
}
