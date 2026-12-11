"use client";

import { usePathname } from "next/navigation";

import { useHighlightedSection } from "@/hooks/use-highlighted-section";

import { SectionLink } from "./section-navigation/section-link";
import { sections } from "./section-navigation/sections";

// Defined once so the hook's effect doesn't restart on every render.
const sectionIds = sections.map(({ id }) => id);

// Rendered from the root layout so it sits outside the masked scroll container
// and the transformed page content, which would break `position: fixed`.
export const SectionNavigation = () => {
  const isHomePage = usePathname() === "/";
  const { highlightedSectionId, highlightClickedSection } =
    useHighlightedSection(sectionIds, isHomePage);

  if (!isHomePage) {
    return null;
  }

  return (
    <nav
      aria-label="Page sections"
      className="fixed top-1/2 left-4 z-20 hidden max-h-[calc(100dvh-3rem)] w-56 -translate-y-1/2 overflow-y-auto p-2 xl:block print:hidden"
    >
      <ol className="flex flex-col gap-1">
        {sections.map((section) => (
          <li key={section.id}>
            <SectionLink
              {...section}
              isHighlighted={section.id === highlightedSectionId}
              onNavigate={() => highlightClickedSection(section.id)}
            />
          </li>
        ))}
      </ol>
    </nav>
  );
};
