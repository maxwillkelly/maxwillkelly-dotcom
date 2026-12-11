import { useEffect, useRef, useState } from "react";

// The reading area runs from the 6rem anchor offset (`scroll-mt-24` on the
// home page) to halfway down the screen.
const readingArea = { rootMargin: "-96px 0px -50% 0px" };

// Keys that scroll the page; pressing one counts as the visitor scrolling.
const scrollKeys = new Set([
  " ",
  "ArrowDown",
  "ArrowUp",
  "End",
  "Home",
  "PageDown",
  "PageUp",
]);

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

// Keeps `visible` in step with which elements intersect the observed area.
const observeVisibility = (
  elements: Element[],
  options: IntersectionObserverInit,
  visible: Set<Element>,
  onChange: () => void,
) => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => updateVisibility(visible, entry));
    onChange();
  }, options);

  elements.forEach((element) => observer.observe(element));

  return () => observer.disconnect();
};

// Calls `onScroll` when the visitor scrolls with the wheel, touch or keyboard,
// but not when a link click scrolls the page.
const watchVisitorScrolling = (onScroll: () => void) => {
  const onKeyDown = (event: KeyboardEvent) => {
    if (scrollKeys.has(event.key)) {
      onScroll();
    }
  };

  window.addEventListener("wheel", onScroll, { passive: true });
  window.addEventListener("touchstart", onScroll, { passive: true });
  window.addEventListener("keydown", onKeyDown);

  return () => {
    window.removeEventListener("wheel", onScroll);
    window.removeEventListener("touchstart", onScroll);
    window.removeEventListener("keydown", onKeyDown);
  };
};

/**
 * Tracks which of the given sections, in page order, is being read: the first one in the reading area. The last
 * section is current once it's fully on screen, because the page may end
 * before it can scroll up into the reading area.
 *
 * A clicked section stays highlighted until the visitor scrolls themselves,
 * so sections near the end of the page still highlight when clicked.
 */
export const useHighlightedSection = (
  sectionIds: readonly string[],
  isEnabled: boolean,
) => {
  const [highlightedSectionId, setHighlightedSectionId] = useState(
    sectionIds[0],
  );
  // The section the visitor last clicked, if they haven't scrolled since.
  const clickedSectionId = useRef<string | null>(null);

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    const elements = sectionIds.flatMap(
      (id) => document.getElementById(id) ?? [],
    );
    const lastElements = elements.slice(-1);
    const inReadingArea = new Set<Element>();
    const fullyVisible = new Set<Element>();

    const findSectionBeingRead = () =>
      (
        lastElements.find((element) => fullyVisible.has(element)) ??
        elements.find((element) => inReadingArea.has(element))
      )?.id;

    const highlight = () => {
      const id = clickedSectionId.current ?? findSectionBeingRead();

      if (id) {
        setHighlightedSectionId(id);
      }
    };

    const stopObservingReadingArea = observeVisibility(
      elements,
      readingArea,
      inReadingArea,
      highlight,
    );
    const stopObservingLastSection = observeVisibility(
      lastElements,
      { threshold: 1 },
      fullyVisible,
      highlight,
    );
    const stopWatchingScrolling = watchVisitorScrolling(() => {
      clickedSectionId.current = null;
      highlight();
    });

    return () => {
      stopObservingReadingArea();
      stopObservingLastSection();
      stopWatchingScrolling();
    };
  }, [sectionIds, isEnabled]);

  const highlightClickedSection = (id: string) => {
    clickedSectionId.current = id;
    setHighlightedSectionId(id);
  };

  return { highlightedSectionId, highlightClickedSection };
};
