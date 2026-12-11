"use client";

import {
  BriefcaseBusiness,
  FolderGit2,
  GraduationCap,
  House,
  Mail,
  Sparkles,
  UserRound,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { type RefObject, useEffect, useRef, useState } from "react";

import { SectionLink } from "./section-navigation/section-link";

const sections = [
  { id: "hero", label: "Introduction", icon: House },
  { id: "about", label: "About", icon: UserRound },
  { id: "ai", label: "How I work", icon: Sparkles },
  { id: "experience", label: "Experience", icon: BriefcaseBusiness },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "contact", label: "Contact", icon: Mail },
];

// Keys that scroll the page; pressing one hands control back to scroll tracking.
const scrollKeys = new Set([
  " ",
  "ArrowDown",
  "ArrowUp",
  "End",
  "Home",
  "PageDown",
  "PageUp",
]);

const isScrolledToBottom = (root: HTMLElement) =>
  root.scrollTop + root.clientHeight >= root.scrollHeight - 1;

const findSectionAtReadingLine = (
  root: HTMLElement,
  elements: HTMLElement[],
) => {
  // Read just below the 6rem anchor offset, allowing for entrance motion.
  const readingLine = root.getBoundingClientRect().top + 120;
  const currentSection = elements.findLast(
    (element) => element.getBoundingClientRect().top <= readingLine,
  );

  return currentSection?.id ?? "hero";
};

/**
 * Follows scrolling in the portfolio container and reports the current
 * section. A clicked section stays current until the visitor scrolls with the
 * wheel, touch or keyboard, so a target that cannot reach the reading line,
 * such as one near the bottom of the page, still shows as current.
 */
const trackActiveSection = (
  root: HTMLElement,
  clickedSectionId: RefObject<string | null>,
  onChange: (id: string) => void,
) => {
  const elements = sections.flatMap(({ id }) => {
    const element = document.getElementById(id);

    return element ? [element] : [];
  });

  // Scroll events and ResizeObserver callbacks already arrive at most once per
  // frame, just before the browser draws, so updates run directly.
  const updateActiveSection = () => {
    if (clickedSectionId.current) {
      onChange(clickedSectionId.current);

      return;
    }

    onChange(
      isScrolledToBottom(root)
        ? "contact"
        : findSectionAtReadingLine(root, elements),
    );
  };

  const forgetClickedSection = () => {
    clickedSectionId.current = null;
    updateActiveSection();
  };

  const forgetClickedSectionOnScrollKey = (event: KeyboardEvent) => {
    if (scrollKeys.has(event.key)) {
      forgetClickedSection();
    }
  };

  updateActiveSection();
  root.addEventListener("scroll", updateActiveSection, { passive: true });
  root.addEventListener("wheel", forgetClickedSection, { passive: true });
  root.addEventListener("touchstart", forgetClickedSection, { passive: true });
  window.addEventListener("keydown", forgetClickedSectionOnScrollKey);

  // Recheck after fonts, content or the scroll container change size.
  // Observing the container also covers window resizes.
  const resizeObserver = new ResizeObserver(updateActiveSection);
  resizeObserver.observe(root);
  const content = document.getElementById("container");

  if (content) {
    resizeObserver.observe(content);
  }

  return () => {
    root.removeEventListener("scroll", updateActiveSection);
    root.removeEventListener("wheel", forgetClickedSection);
    root.removeEventListener("touchstart", forgetClickedSection);
    window.removeEventListener("keydown", forgetClickedSectionOnScrollKey);
    resizeObserver.disconnect();
  };
};

export const SectionNavigation = () => {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  const [highlightedSectionId, setHighlightedSectionId] = useState("hero");
  // The section the visitor last clicked, if they haven't scrolled since. While
  // set, it overrides the section worked out from the scroll position.
  const clickedSectionId = useRef<string | null>(null);

  useEffect(() => {
    const root = document.getElementById("portfolio-scroll");

    if (!isHomePage || !root) {
      return;
    }

    return trackActiveSection(root, clickedSectionId, setHighlightedSectionId);
  }, [isHomePage]);

  if (!isHomePage) {
    return null;
  }

  const handleSectionClick = (id: string) => {
    clickedSectionId.current = id;
    setHighlightedSectionId(id);
  };

  return (
    <nav
      aria-label="Page sections"
      className="fixed top-1/2 left-4 z-20 hidden max-h-[calc(100dvh-3rem)] w-56 -translate-y-1/2 overflow-y-auto p-2 xl:block print:hidden"
    >
      <ol className="flex flex-col gap-1">
        {sections.map(({ id, label, icon }) => (
          <li key={id}>
            <SectionLink
              id={id}
              label={label}
              icon={icon}
              isActive={id === highlightedSectionId}
              onSelect={handleSectionClick}
            />
          </li>
        ))}
      </ol>
    </nav>
  );
};
