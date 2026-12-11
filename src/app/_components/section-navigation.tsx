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
  clickedSectionId: RefObject<string | null>,
  onChange: (id: string) => void,
) => {
  const elements = sections.flatMap(({ id }) => {
    const element = document.getElementById(id);

    return element ? [element] : [];
  });
  let frame: number | null = null;

  const updateActiveSection = () => {
    frame = null;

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

  const scheduleUpdate = () => {
    frame ??= requestAnimationFrame(updateActiveSection);
  };

  const forgetClickedSection = () => {
    clickedSectionId.current = null;
    scheduleUpdate();
  };

  const forgetClickedSectionOnScrollKey = (event: KeyboardEvent) => {
    if (scrollKeys.has(event.key)) {
      forgetClickedSection();
    }
  };

  scheduleUpdate();
  root.addEventListener("scroll", scheduleUpdate, { passive: true });
  root.addEventListener("wheel", forgetClickedSection, { passive: true });
  root.addEventListener("touchstart", forgetClickedSection, { passive: true });
  window.addEventListener("keydown", forgetClickedSectionOnScrollKey);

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
    root.removeEventListener("wheel", forgetClickedSection);
    root.removeEventListener("touchstart", forgetClickedSection);
    window.removeEventListener("keydown", forgetClickedSectionOnScrollKey);
    resizeObserver.disconnect();

    if (frame !== null) {
      cancelAnimationFrame(frame);
    }
  };
};

export const SectionNavigation = () => {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  // The section highlighted in the navigation.
  const [activeSectionId, setActiveSectionId] = useState("hero");
  // The section the visitor last clicked, if they haven't scrolled since. While
  // set, it overrides the section worked out from the scroll position.
  const clickedSectionId = useRef<string | null>(null);

  useEffect(() => {
    const root = document.getElementById("portfolio-scroll");

    if (!isHomePage || !root) {
      return;
    }

    return trackActiveSection(root, clickedSectionId, setActiveSectionId);
  }, [isHomePage]);

  if (!isHomePage) {
    return null;
  }

  const handleSectionClick = (id: string) => {
    clickedSectionId.current = id;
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
              onSelect={handleSectionClick}
            />
          </li>
        ))}
      </ol>
    </nav>
  );
};
