import type { LucideIcon } from "lucide-react";

type SectionLinkProps = {
  id: string;
  label: string;
  icon: LucideIcon;
};

export const SectionLink = ({ id, label, icon: Icon }: SectionLinkProps) => (
  <a
    href={`#${id}`}
    className="flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm text-muted transition-colors hover:bg-default hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transition-none"
  >
    <Icon aria-hidden="true" className="size-4 shrink-0" />
    {label}
  </a>
);
