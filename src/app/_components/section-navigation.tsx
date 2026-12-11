"use client";

import { usePathname } from "next/navigation";
import { type RefObject, useEffect, useRef, useState } from "react";

import { SectionLink } from "./section-navigation/section-link";

const sections = [
  { id: "hero", label: "Introduction" },
  { id: "about", label: "About" },
  { id: "ai", label: "How I work" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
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
  selectedSectionId: RefObject<string | null>,
  onChange: (id: string) => void,
) => {
  const elements = sections.flatMap(({ id }) => {
    const element = document.getElementById(id);

    return element ? [element] : [];
  });
  let frame: number | null = null;

  const updateActiveSection = () => {
    frame = null;

    if (selectedSectionId.current) {
      onChange(selectedSectionId.current);

      return;
    }

    onChange(
      isScrolledToBottom(root)
        ? "contact"
        : findSectionAtReadingLine(root, elements),
    );
  };

  const scheduleUpdate = () => {
    frame ??= requestAnimationFrame(updateActiveSection);
  };

  const releaseSelection = () => {
    selectedSectionId.current = null;
    scheduleUpdate();
  };

  const releaseSelectionOnScrollKey = (event: KeyboardEvent) => {
    if (scrollKeys.has(event.key)) {
      releaseSelection();
    }
  };

  scheduleUpdate();
  root.addEventListener("scroll", scheduleUpdate, { passive: true });
  root.addEventListener("wheel", releaseSelection, { passive: true });
  root.addEventListener("touchstart", releaseSelection, { passive: true });
  window.addEventListener("keydown", releaseSelectionOnScrollKey);

  // Recheck after fonts, content or the scroll container change size.
  // Observing the container also covers window resizes.
  const resizeObserver = new ResizeObserver(scheduleUpdate);
  resizeObserver.observe(root);
  const content = document.getElementById("container");

  if (content) {
    resizeObserver.observe(content);
  }

  return () => {
    root.removeEventListener("scroll", scheduleUpdate);
    root.removeEventListener("wheel", releaseSelection);
    root.removeEventListener("touchstart", releaseSelection);
    window.removeEventListener("keydown", releaseSelectionOnScrollKey);
    resizeObserver.disconnect();

    if (frame !== null) {
      cancelAnimationFrame(frame);
    }
  };
};

export const SectionNavigation = () => {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  const [activeSectionId, setActiveSectionId] = useState("hero");
  const selectedSectionId = useRef<string | null>(null);

  useEffect(() => {
    const root = document.getElementById("portfolio-scroll");

    if (!isHomePage || !root) {
      return;
    }

    return trackActiveSection(root, selectedSectionId, setActiveSectionId);
  }, [isHomePage]);

  if (!isHomePage) {
    return null;
  }

  const selectSection = (id: string) => {
    selectedSectionId.current = id;
    setActiveSectionId(id);
  };

  return (
    <nav
      aria-label="Page sections"
      className="section-navigation fixed top-1/2 left-4 z-20 hidden max-h-[calc(100dvh-3rem)] w-56 -translate-y-1/2 overflow-y-auto px-1 py-2 xl:block print:hidden"
    >
      <ol>
        {sections.map(({ id, label }) => (
          <li key={id}>
            <SectionLink
              id={id}
              label={label}
              isActive={id === activeSectionId}
              onSelect={selectSection}
            />
          </li>
        ))}
      </ol>
    </nav>
  );
};
