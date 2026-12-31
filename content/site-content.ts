import { STUDIO_CONTACT } from "./contact";
import { ACHIEVEMENT_COUNTERS, SHOW_COUNTERS, type AchievementCounter } from "./counters";
import {
  PROJECT_CATEGORIES,
  PROJECT_SECTIONS,
  PROJECTS,
  type ProjectCategoryFilter,
  type ProjectItem,
  type ProjectPhoto,
  type ProjectStatus,
} from "./projects";
import { SERVICES, type ServiceDiscipline } from "./services";

export {
  ACHIEVEMENT_COUNTERS,
  PROJECT_CATEGORIES,
  PROJECT_SECTIONS,
  PROJECTS,
  SERVICES,
  SHOW_COUNTERS,
  STUDIO_CONTACT,
};

export type {
  AchievementCounter,
  ProjectCategoryFilter,
  ProjectItem,
  ProjectPhoto,
  ProjectStatus,
  ServiceDiscipline,
};

/** Backwards-compatible alias for `STUDIO_CONTACT` */
export const CONTACT_INFO = STUDIO_CONTACT;

/** Backwards-compatible alias for `SERVICES` */
export const EXPERTISE_DISCIPLINES = SERVICES;

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface ProcessStage {
  number: string;
  title: string;
  description: string;
}

export interface WhyChooseUsItem {
  number: string;
  title: string;
  description: string;
  needsConfirmation?: boolean;
}

export interface TestimonialItem {
  quote: string;
  clientName: string;
  projectTitle: string;
}

export const SITE_META = {
  brandName: "SUNSHINE INFRA",
  studioSubtitle: "Saad Nadaf Architects",
  fullBrandTitle: "SUNSHINE INFRA – Saad Nadaf Architects",
  tagline: "Architecture, engineering, interior design, and civil construction studio.",
  domainPlaceholder: "sunshine-infra-website.vercel.app",
  copyright: "© SUNSHINE INFRA – Saad Nadaf Architects. All rights reserved.",
};

export const HEADER_NAV_LINKS: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/projects" },
  { label: "Our Team", href: "/team" },
  { label: "Contact Us", href: "/contact" },
];

export const HEADER_CTA = {
  label: "Request a Quote",
  href: "/#inquiry",
};

export const FOOTER_NAV_LINKS: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/projects" },
  { label: "Our Team", href: "/team" },
  { label: "Contact Us", href: "/contact" },
];

export const LEGAL_NAV_LINKS: NavLinkItem[] = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Use", href: "/terms" },
  { label: "Cookie Notice", href: "/cookies" },
  { label: "Accessibility", href: "/accessibility" },
];

export const PAGE_SEO = {
  ogImagePlaceholder: "/images/og-share.png",
  ogImageAlt: "SUNSHINE INFRA – Saad Nadaf Architects",
  home: {
    title: "SUNSHINE INFRA – Saad Nadaf Architects | Architecture, Engineering & Construction",
    description:
      "SUNSHINE INFRA – Saad Nadaf Architects provides residential, commercial, and industrial construction, architectural design, civil engineering, interior design, BIM, and VR.",
  },
  about: {
    title: "About Us",
    description:
      "Learn about SUNSHINE INFRA – Saad Nadaf Architects, our integrated architecture, engineering, and construction workflow, and why clients choose our studio.",
  },
  services: {
    title: "Services",
    description:
      "Explore our services across Residential, Commercial, Industrial, Architectural Design, Civil & Engineering, Interior Design, BIM, and VR.",
  },
  projects: {
    title: "Projects",
    description:
      "Ongoing, completed, and upcoming architecture, engineering, interior design, and civil construction projects by SUNSHINE INFRA.",
  },
  team: {
    title: "Our Team",
    description:
      "Meet the architects, engineers, and management team at SUNSHINE INFRA – Saad Nadaf Architects.",
  },
  contact: {
    title: "Contact Us",
    description:
      "Contact SUNSHINE INFRA – Saad Nadaf Architects in Sangli via our enquiry form, phone, WhatsApp, or email.",
  },
  privacyPolicy: {
    title: "Privacy Policy (Draft)",
    description:
      "Draft Privacy Policy explaining how SUNSHINE INFRA – Saad Nadaf Architects collects, uses, and protects enquiry details.",
  },
  terms: {
    title: "Terms of Use (Draft)",
    description:
      "Draft Terms of Use governing access to the SUNSHINE INFRA – Saad Nadaf Architects public website.",
  },
  cookies: {
    title: "Cookie Notice (Draft)",
    description:
      "Draft Cookie Notice detailing the strictly necessary technical behaviour of the SUNSHINE INFRA website.",
  },
  accessibility: {
    title: "Accessibility Statement (Draft)",
    description:
      "Accessibility commitment and studio contact details for SUNSHINE INFRA – Saad Nadaf Architects.",
  },
  notFound: {
    title: "Page Not Found",
    description: "The requested page on SUNSHINE INFRA – Saad Nadaf Architects could not be found.",
  },
};

export const LEGAL_CONTENT = {
  draftBanner: "DRAFT – pending review by the company's legal adviser",
  draftFootnote:
    "This document is a working draft prepared for owner review and does not constitute final legal advice.",
  lastUpdatedPlaceholder: "[LAST UPDATED DATE — pending legal review]",
  retentionPeriodPlaceholder: "[RETENTION PERIOD — pending owner confirmation]",
  governingLawPlaceholder: "[GOVERNING LAW]",
};

export const HOME_CONTENT = {
  hero: {
    eyebrow: "SAAD NADAF ARCHITECTS",
    headline: "Designing spaces with SUNSHINE INFRA",
    subheadline:
      "Architecture, engineering, interior design, and civil construction crafted for residential, commercial, and industrial environments.",
    primaryCta: { label: "Explore Projects", href: "#projects" },
    secondaryCta: { label: "Request a Quote", href: "/#inquiry" },
    videoDesktop: "/videos/hero-walkthrough.mp4",
    videoMobile: "/videos/hero-walkthrough-mobile.mp4",
    poster: "/images/hero-poster.webp",
    image: "/images/hero-villa.webp",
    imageAlt: "SUNSHINE INFRA – architecture and interiors",
    isPlaceholder: true,
  },
  studioIntro: {
    eyebrow: "About SUNSHINE INFRA",
    headline:
      "Architectural planning, civil engineering, interiors, and construction under one studio team.",
    body: "SUNSHINE INFRA – Saad Nadaf Architects works across houses, villas, bungalows, apartments, offices, retail showrooms, warehouses, and factories—combining 2D drawings, 3D elevations, BIM coordination, VR walkthroughs, and on-site execution.",
    ctaLabel: "About Us",
    ctaHref: "/about",
  },
  expertiseSection: {
    eyebrow: "Our Services",
    title: "Eight disciplines from concept to build",
    description:
      "Residential, Commercial, Industrial, Architectural Design, Civil & Engineering, Interior Design, BIM – Building Information Modelling, and VR – Virtual Reality.",
    ctaLabel: "All Services",
    ctaHref: "/services",
  },
  selectedWorkSection: {
    eyebrow: "Selected Work",
    title: "Residential & Commercial Projects",
    ctaLabel: "View Full Portfolio",
    ctaHref: "/projects",
  },
  processSection: {
    eyebrow: "Methodology",
    title: "How each project moves from brief to handover",
    stages: [
      {
        number: "01",
        title: "Concept & Space Planning",
        description:
          "Site study, functional floor plans, and 3D exterior elevations tailored to plot orientation, daylight, and residential or commercial requirements.",
      },
      {
        number: "02",
        title: "Working Drawings & BIM",
        description:
          "Detailed 2D architectural sets, 3D Building Information Models, clash checks, and interactive VR walkthroughs before site work starts.",
      },
      {
        number: "03",
        title: "Engineering & Estimation",
        description:
          "Structural engineering coordination, quantity estimation, material schedules, and technical drawings aligned with civil site logistics.",
      },
      {
        number: "04",
        title: "Civil & Interior Execution",
        description:
          "Site development, RCC civil works, masonry, and interior finishing with furniture and lighting layouts carried through to completion.",
      },
    ] as ProcessStage[],
  },
  whyChooseUsSection: {
    eyebrow: "Why Choose Us",
    title: "Why clients work with SUNSHINE INFRA",
    description:
      "Specific design, engineering, and coordination workflows structured across our Sangli practice.",
  },
  teamSection: {
    eyebrow: "The Studio",
    title: "Our Team",
    description:
      "Architects, civil engineers, management, and drafting working together from initial briefing to site handover.",
    ctaLabel: "Meet Our Team",
    ctaHref: "/team",
  },
  inquirySection: {
    eyebrow: "Request a Quote",
    title: "Send an Enquiry",
    subtitle: "Tell us about your project scope and location, and our team will review your brief.",
  },
  ctaBand: {
    eyebrow: "New Commissions",
    headline: "Planning a residential, commercial, or industrial project?",
    ctaLabel: "Request a Quote",
    ctaHref: "/#inquiry",
  },
};

/**
 * Specific workflow strengths written in plain language without unverified claims.
 * Unconfirmed points are marked with [CONFIRM] for owner review in this data file.
 */
export const WHY_CHOOSE_US: WhyChooseUsItem[] = [
  {
    number: "01",
    title: "Architecture, Engineering & Interiors Together",
    description:
      "Concept plans, 3D elevations, structural engineering drawings, and interior layouts are prepared inside one studio team instead of separate unconnected vendors.",
    // [CONFIRM] Owner to confirm turnkey build vs consultancy scope boundaries for different project sizes.
    needsConfirmation: true,
  },
  {
    number: "02",
    title: "3D Elevations & VR Before Construction",
    description:
      "Clients review exterior proportions, BIM coordination models, and VR property walkthroughs before civil excavation or material procurement begins.",
    // [CONFIRM] Owner to confirm whether VR walkthroughs are included in standard packages or as an optional service.
    needsConfirmation: true,
  },
  {
    number: "03",
    title: "Experience Across Three Project Types",
    description:
      "Studio services cover residential homes, bungalows, and apartments alongside commercial offices, showrooms, retail spaces, and industrial sheds or warehouses.",
    // [CONFIRM] Owner to confirm project types to prioritise on homepage after upcoming commercial/industrial photos arrive.
    needsConfirmation: true,
  },
  {
    number: "04",
    title: "Drawing Coordination Through Site Works",
    description:
      "Technical working drawings, quantity estimation, and reinforcement stage reviews support civil construction and interior finishing through handover.",
    // [CONFIRM] Owner to confirm published inspection cadence or supervision service terms.
    needsConfirmation: true,
  },
];

export const ABOUT_CONTENT = {
  eyebrow: "About SUNSHINE INFRA",
  headline: "Architecture, engineering, interiors, and civil construction in one integrated studio.",
  intro:
    "SUNSHINE INFRA – Saad Nadaf Architects works across houses, villas, apartments, offices, showrooms, warehouses, and bespoke interiors—uniting space planning with engineering drawings and site execution.",
  storyTitle: "Company Profile & Practice",
  storyParagraphs: [
    "SUNSHINE INFRA combines architectural design, civil engineering, interior spaces, Building Information Modelling (BIM), and interactive Virtual Reality (VR) walkthroughs to support residential, commercial, and industrial projects from initial brief through site delivery.",
    "By coordinating 2D working drawings, structural documentation, estimation, and on-site construction supervision under one studio roof, our team keeps schedule stages and technical decisions clear from start to finish.",
  ],
  vision: {
    title: "Our Focus",
    body: "Creating functional, well-proportioned buildings and interiors tailored to light, climate, and everyday use.",
  },
  mission: {
    title: "Our Approach",
    body: "Combining concept layouts, 3D visualization, structural coordination, estimation, and site supervision across every project stage.",
  },
  values: [
    {
      number: "01",
      title: "Functional Space Planning",
      description:
        "Daylight, ventilation, and practical circulation across residential homes, commercial offices, and industrial layouts.",
    },
    {
      number: "02",
      title: "Coordinated Drawings & BIM",
      description:
        "Working drawings, 3D BIM models, and structural documentation checked for clashes before site construction begins.",
    },
    {
      number: "03",
      title: "Multi-Discipline Workflow",
      description:
        "Architects, design engineers, civil engineers, management, and drafting coordinating directly across project stages.",
    },
    {
      number: "04",
      title: "Staged Site Supervision",
      description:
        "Structured project scheduling, stage reviews, and direct studio communication during civil and interior works.",
    },
  ],
};

/**
 * Hidden until client approves testimonials with attribution.
 * Keep `SHOW_TESTIMONIALS = false` and `TESTIMONIALS = []` until permission is confirmed.
 */
export const SHOW_TESTIMONIALS = false;
export const TESTIMONIALS: TestimonialItem[] = [];

export const ENQUIRY_SERVICES = [
  "Residential",
  "Commercial",
  "Industrial",
  "Architectural Design",
  "Civil & Engineering",
  "Interior Design",
  "BIM – Building Information Modelling",
  "VR – Virtual Reality",
  "Other",
] as const;

export const ENQUIRY_BUDGET_OPTIONS = [
  "Prefer not to specify",
  "Under ₹15 Lakh",
  "₹15–35 Lakh",
  "₹35–75 Lakh",
  "₹75 Lakh–1.5 Crore",
  "Above ₹1.5 Crore",
] as const;

export type EnquiryServiceOption = (typeof ENQUIRY_SERVICES)[number];
export type EnquiryBudgetOption = (typeof ENQUIRY_BUDGET_OPTIONS)[number];
