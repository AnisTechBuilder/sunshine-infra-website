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
    eyebrow: "Saad Nadaf Architects",
    headline: "Designing spaces with quiet precision",
    subheadline:
      "Architecture, engineering, interior design, and civil construction crafted for residential, commercial, and industrial environments.",
    primaryCta: { label: "Explore Projects", href: "/projects" },
    secondaryCta: { label: "Request a Quote", href: "/#inquiry" },
    videoDesktop: "/videos/hero-walkthrough.mp4",
    videoMobile: "/videos/hero-walkthrough-mobile.mp4",
    image: "/images/hero-villa.jpg",
    imageAlt: "SUNSHINE INFRA – architecture and interiors",
    isPlaceholder: true,
  },
  studioIntro: {
    eyebrow: "About SUNSHINE INFRA",
    headline:
      "Integrated architecture, engineering, interior design, and civil construction under one accountable studio.",
    body: "SUNSHINE INFRA – Saad Nadaf Architects combines spatial planning, structural coordination, and disciplined site construction to deliver residential, commercial, industrial, and bespoke interior spaces with lasting quality.",
    ctaLabel: "About Us",
    ctaHref: "/about",
  },
  expertiseSection: {
    eyebrow: "Our Services",
    title: "Design, engineering & delivery",
    description:
      "Comprehensive services spanning Residential, Commercial, Industrial, Architectural Design, Civil & Engineering, Interior Design, BIM, and VR.",
    ctaLabel: "All Services",
    ctaHref: "/services",
  },
  selectedWorkSection: {
    eyebrow: "Project Gallery",
    title: "Ongoing, Completed & Upcoming",
    ctaLabel: "Explore Projects",
    ctaHref: "/projects",
  },
  processSection: {
    eyebrow: "Methodology",
    title: "From concept to execution",
    stages: [
      {
        number: "01",
        title: "Design",
        description:
          "Site study, spatial massing, and architectural concept tailored to light and context.",
      },
      {
        number: "02",
        title: "Planning",
        description:
          "Technical documentation, BIM coordination, estimation, and engineering alignment.",
      },
      {
        number: "03",
        title: "Coordination",
        description:
          "Structured consultant, craftsperson, and site-logistics coordination across stages.",
      },
      {
        number: "04",
        title: "Execution",
        description:
          "Disciplined civil construction and interior finishing delivered with close supervision.",
      },
    ] as ProcessStage[],
  },
  whyChooseUsSection: {
    eyebrow: "Why Choose Us",
    title: "Coordinated design and accountable site delivery",
    description:
      "Focused workflow strengths structured around design clarity, engineering coordination, and transparent execution.",
  },
  teamSection: {
    eyebrow: "The Studio",
    title: "Our Team",
    description:
      "Architects, engineers, and management working closely from briefing through site completion.",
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
 * Substantiated studio strengths aligned with the requirements brief.
 * Items marked `needsConfirmation: true` require owner review before adding specific metrics or certifications.
 */
export const WHY_CHOOSE_US: WhyChooseUsItem[] = [
  {
    number: "01",
    title: "Coordinated Design & Engineering",
    description:
      "Architectural planning, structural coordination, interior layouts, BIM clash checks, and civil drawings aligned within one studio team.",
    // [NEEDS OWNER CONFIRMATION] Confirm any software certifications or turnaround benchmarks to highlight.
    needsConfirmation: true,
  },
  {
    number: "02",
    title: "End-to-End Project Execution",
    description:
      "Seamless continuity from 2D/3D design and VR presentations through site development, civil works, and interior finishing.",
    // [NEEDS OWNER CONFIRMATION] Confirm scope boundaries between turnkey build vs consultancy packages.
    needsConfirmation: true,
  },
  {
    number: "03",
    title: "Focus on Material & Build Quality",
    description:
      "Technical working drawings, reinforcement supervision, and finish detailing aimed at long-term structural dependability.",
    // [NEEDS OWNER CONFIRMATION] Owner to add approved quality checklist / inspection standards if published.
    needsConfirmation: true,
  },
  {
    number: "04",
    title: "Clear Planning & Communication",
    description:
      "Structured estimation, milestone tracking, and responsive client updates from initial consultation to site handover.",
    // [NEEDS OWNER CONFIRMATION] Owner to approve any specific milestone or reporting commitments.
    needsConfirmation: true,
  },
];

export const ABOUT_CONTENT = {
  eyebrow: "About SUNSHINE INFRA",
  headline: "Architecture, engineering, interiors, and civil construction in one integrated studio.",
  intro:
    "SUNSHINE INFRA – Saad Nadaf Architects works across residential, commercial, industrial, and bespoke interior commissions, uniting design clarity with technical engineering and disciplined civil execution.",
  storyTitle: "Company Profile & Practice",
  storyParagraphs: [
    "SUNSHINE INFRA combines architectural design, civil engineering, interior spaces, Building Information Modelling (BIM), and interactive Virtual Reality (VR) walkthroughs to support projects from initial concept through site delivery.",
    "By coordinating design drawings, structural documentation, estimation, and on-site construction monitoring under one studio roof, we help clients move from planning to completion with clear accountability.",
  ],
  vision: {
    title: "Our Focus",
    body: "Creating functional, well-proportioned buildings and interiors tailored to light, climate, and everyday use.",
  },
  mission: {
    title: "Our Approach",
    body: "Integrating architectural intent, structural coordination, transparent estimation, and disciplined execution at every stage.",
  },
  values: [
    {
      number: "01",
      title: "Spatial Restraint",
      description:
        "Proportion, daylight, and functional clarity prioritized across residential, commercial, and industrial layouts.",
    },
    {
      number: "02",
      title: "Technical Precision",
      description:
        "Coordinated working drawings, BIM validation, and accurate structural documentation before work commences.",
    },
    {
      number: "03",
      title: "Integrated Delivery",
      description:
        "Unified coordination between architects, civil engineers, interior designers, and project management.",
    },
    {
      number: "04",
      title: "Disciplined Site Supervision",
      description:
        "Structured project planning, stage inspections, and clear client communication.",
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
