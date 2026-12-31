export type ProjectStatus = "Ongoing" | "Completed" | "Upcoming";

export type ProjectCategoryFilter =
  | "All"
  | "Residential"
  | "Commercial"
  | "Industrial"
  | "Interior"
  | "Civil & Engineering"
  | "VR";

export interface ProjectPhoto {
  src: string;
  alt: string;
  caption?: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  category: Exclude<ProjectCategoryFilter, "All">;
  status: ProjectStatus;
  /** Optional location — publish only when approved by the client/owner */
  location?: string;
  /** Current stage (for Ongoing) or completion year (for Completed) */
  stageOrYear?: string;
  shortDescription: string;
  description: string[];
  scope: string[];
  photos: ProjectPhoto[];
}

export const PROJECT_CATEGORIES: ProjectCategoryFilter[] = [
  "All",
  "Residential",
  "Commercial",
  "Industrial",
  "Interior",
  "Civil & Engineering",
  "VR",
];

export const PROJECT_SECTIONS: Array<{
  status: ProjectStatus;
  title: string;
  description: string;
  emptyMessage: string;
}> = [
  {
    status: "Ongoing",
    title: "Ongoing Projects",
    description:
      "Projects currently under execution, including current site stage and approved progress imagery.",
    emptyMessage: "Our project portfolio is being updated.",
  },
  {
    status: "Completed",
    title: "Completed Projects",
    description:
      "Delivered architectural, interior, and civil construction commissions.",
    emptyMessage: "Our project portfolio is being updated.",
  },
  {
    status: "Upcoming",
    title: "Upcoming Projects",
    description:
      "Confirmed or planned projects permitted for announcement.",
    emptyMessage: "Our project portfolio is being updated.",
  },
];

/**
 * OWNER ACTION: Add verified company projects below.
 * Ships empty (`[]`) until real photography and client publication permissions are provided.
 * Do not add placeholder or unconfirmed leads here.
 */
export const PROJECTS: ProjectItem[] = [];
