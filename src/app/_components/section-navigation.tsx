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

// Rendered from the root layout so it sits outside the masked scroll container
// and the transformed page content, which would break `position: fixed`.
export const SectionNavigation = () => {
  const pathname = usePathname();

  if (pathname !== "/") {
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
            <SectionLink {...section} />
          </li>
        ))}
      </ol>
    </nav>
  );
};
