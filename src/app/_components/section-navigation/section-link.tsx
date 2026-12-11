"use client";

import type { LucideIcon } from "lucide-react";
import type { MouseEvent } from "react";

const isModifiedClick = (event: MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

type SectionLinkProps = {
  id: string;
  label: string;
  icon: LucideIcon;
  isActive: boolean;
  onSelect: (id: string) => void;
};

export const SectionLink = ({
  id,
  label,
  icon: Icon,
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
    className="flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm text-muted transition-colors hover:bg-default hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus aria-[current=location]:bg-accent-soft aria-[current=location]:font-semibold aria-[current=location]:text-accent motion-reduce:transition-none"
  >
    <Icon aria-hidden="true" className="size-4 shrink-0" />
    {label}
  </a>
);
