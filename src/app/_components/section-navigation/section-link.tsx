"use client";

import type { MouseEvent } from "react";

const isModifiedClick = (event: MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

type SectionLinkProps = {
  id: string;
  label: string;
  isActive: boolean;
  onSelect: (id: string) => void;
};

export const SectionLink = ({
  id,
  label,
  isActive,
  onSelect,
}: SectionLinkProps) => (
  <a
    href={`#${id}`}
    aria-current={isActive ? "location" : undefined}
    onClick={(event) => {
      // Modified clicks open a new tab or window and don't scroll this page.
      if (!isModifiedClick(event)) {
        onSelect(id);
      }
    }}
    className="group flex min-h-11 items-center rounded-sm px-1 text-sm text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus aria-[current=location]:font-semibold aria-[current=location]:text-accent motion-reduce:transition-none"
  >
    <span className="section-navigation-item inline-flex origin-left items-center gap-4 motion-safe:transition-transform motion-safe:duration-240 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]">
      <span
        aria-hidden="true"
        className="h-px w-10 shrink-0 rounded-full bg-muted transition-colors group-hover:bg-foreground group-aria-[current=location]:bg-accent motion-reduce:transition-none"
      />
      {label}
    </span>
  </a>
);
