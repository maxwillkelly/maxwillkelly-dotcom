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
import { useEffect, useState } from "react";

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

// The reading area runs from the 6rem anchor offset (`scroll-mt-24` in
// page.tsx) to halfway down the screen.
const readingArea = { rootMargin: "-96px 0px -50% 0px" };

const updateVisibility = (
  visible: Set<Element>,
  { target, isIntersecting }: IntersectionObserverEntry,
) => {
  if (isIntersecting) {
    visible.add(target);
  } else {
    visible.delete(target);
  }
};

/**
 * Returns the section being read: the first one in the reading area. The last
 * section is current once it's fully on screen, because the page may end
 * before it can scroll up into the reading area.
 */
const useHighlightedSection = (isEnabled: boolean) => {
  const [highlightedSectionId, setHighlightedSectionId] = useState("hero");

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    const elements = sections.flatMap(
      ({ id }) => document.getElementById(id) ?? [],
    );
    const lastElement = elements.at(-1);
    const inReadingArea = new Set<Element>();
    const fullyVisible = new Set<Element>();

    const highlight = () => {
      const current =
        lastElement && fullyVisible.has(lastElement)
          ? lastElement
          : elements.find((element) => inReadingArea.has(element));

      if (current) {
        setHighlightedSectionId(current.id);
      }
    };

    const track =
      (visible: Set<Element>) => (entries: IntersectionObserverEntry[]) => {
        entries.forEach((entry) => updateVisibility(visible, entry));
        highlight();
      };

    const readingAreaObserver = new IntersectionObserver(
      track(inReadingArea),
      readingArea,
    );
    const lastSectionObserver = new IntersectionObserver(track(fullyVisible), {
      threshold: 1,
    });

    elements.forEach((element) => readingAreaObserver.observe(element));

    if (lastElement) {
      lastSectionObserver.observe(lastElement);
    }

    return () => {
      readingAreaObserver.disconnect();
      lastSectionObserver.disconnect();
    };
  }, [isEnabled]);

  return highlightedSectionId;
};

// Rendered from the root layout so it sits outside the masked scroll container
// and the transformed page content, which would break `position: fixed`.
export const SectionNavigation = () => {
  const isHomePage = usePathname() === "/";
  const highlightedSectionId = useHighlightedSection(isHomePage);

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
            />
          </li>
        ))}
      </ol>
    </nav>
  );
};
