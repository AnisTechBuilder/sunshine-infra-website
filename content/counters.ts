export interface AchievementCounter {
  id: string;
  label: string;
  /** Numeric value confirmed by SUNSHINE INFRA. Leave null to keep hidden. */
  value: number | null;
  suffix: string;
}

/**
 * Set to `true` ONLY after SUNSHINE INFRA confirms the verified statistics below.
 * While `false` (or while every `value` is `null`), the homepage counter strip stays hidden.
 */
export const SHOW_COUNTERS = false;

export const ACHIEVEMENT_COUNTERS: AchievementCounter[] = [
  {
    id: "years-of-experience",
    label: "Years of Experience",
    value: null,
    suffix: "+",
  },
  {
    id: "ongoing-projects",
    label: "Ongoing Projects",
    value: null,
    suffix: "+",
  },
  {
    id: "completed-projects",
    label: "Completed Projects",
    value: null,
    suffix: "+",
  },
  {
    id: "upcoming-projects",
    label: "Upcoming Projects",
    value: null,
    suffix: "+",
  },
];
