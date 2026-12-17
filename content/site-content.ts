/**
 * CENTRALIZED CONTENT STORE — SUNSHINE INFRA – Saad Nadaf Architects
 *
 * Replace all placeholder copy, project records, team profiles, contact details,
 * and image paths in this single file before production launch.
 *
 * Every item marked `isPlaceholder: true` (or containing "Placeholder") uses
 * representative studio copy and must be confirmed with the owner.
 */

export type ServiceCategory =
  | "Residential"
  | "Commercial"
  | "Interior Design"
  | "Civil Construction";

export type ProjectFilterCategory =
  | "All"
  | "Residential"
  | "Commercial"
  | "Interior"
  | "Civil";

export type ProjectStatus = "Completed" | "Ongoing" | "Concept";

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface ExpertiseDiscipline {
  number: string;
  slug: "residential" | "commercial" | "interior-design" | "civil-construction";
  title: ServiceCategory;
  filterKey: Exclude<ProjectFilterCategory, "All">;
  shortDescription: string;
  eyebrow: string;
  heroTitle: string;
  heroSummary: string;
  overview: string[];
  deliverables: string[];
  typologies: string[];
  image: string;
  imageAlt: string;
  isPlaceholder: boolean;
}

export interface ProcessStage {
  number: string;
  title: string;
  description: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  category: ServiceCategory;
  filterCategory: Exclude<ProjectFilterCategory, "All">;
  status: ProjectStatus;
  location: string;
  year: string;
  area: string;
  scope: string[];
  summary: string;
  description: string[];
  materials: string[];
  coverImage: string;
  coverImageAlt: string;
  aspectVariant: "wide" | "standard";
  gallery: {
    src: string;
    alt: string;
    caption: string;
  }[];
  featuredOnHome: boolean;
  isPlaceholder: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  discipline: string;
  bio: string;
  portraitImage: string;
  portraitAlt: string;
  isPlaceholder: boolean;
}

export const SITE_META = {
  brandName: "SUNSHINE INFRA",
  studioSubtitle: "Saad Nadaf Architects",
  fullBrandTitle: "SUNSHINE INFRA – Saad Nadaf Architects",
  tagline: "Architecture, interior design, and civil construction studio.",
  domainPlaceholder: "sunshineinfra.com",
  copyright: "© SUNSHINE INFRA – Saad Nadaf Architects. All rights reserved.",
  placeholderNotice:
    "PLACEHOLDER CONTENT — Sample project records, team details, imagery, and contact details are placeholders awaiting owner verification.",
};

export const HEADER_NAV_LINKS: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/projects" },
  { label: "Contact", href: "/contact" },
];

export const FOOTER_NAV_LINKS: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/projects" },
  { label: "Our Team", href: "/team" },
  { label: "Contact", href: "/contact" },
];

export const LEGAL_NAV_LINKS: NavLinkItem[] = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Use", href: "/terms" },
  { label: "Cookie Notice", href: "/cookies" },
  { label: "Accessibility", href: "/accessibility" },
];

// confirm country code and full number with owner (owner gave "88056 37613")
const STUDIO_PHONE_DISPLAY = "+880 56 37613";
const STUDIO_WHATSAPP_URL = "https://wa.me/8805637613";
const STUDIO_EMAIL = "Sunshineinfra10@gmail.com";

export const CONTACT_INFO = {
  isPlaceholder: true,
  email: STUDIO_EMAIL,
  emailHref: `mailto:${STUDIO_EMAIL}`,
  phone: STUDIO_PHONE_DISPLAY,
  whatsappDisplay: STUDIO_PHONE_DISPLAY,
  whatsappUrl: STUDIO_WHATSAPP_URL,
  addressLine1: "Office Address — PLACEHOLDER",
  addressLine2: "District, City 000000 (PLACEHOLDER)",
  officeHours: "Monday – Saturday, 09:30 – 18:30 (PLACEHOLDER)",
  socialLinks: [
    { label: "Instagram (Placeholder)", href: "/contact#social-placeholder", platform: "instagram" as const },
    { label: "LinkedIn (Placeholder)", href: "/contact#social-placeholder", platform: "linkedin" as const },
    { label: "WhatsApp", href: STUDIO_WHATSAPP_URL, platform: "whatsapp" as const },
    { label: "Email Studio", href: `mailto:${STUDIO_EMAIL}`, platform: "email" as const },
  ],
};

export const PAGE_SEO = {
  ogImagePlaceholder: "/images/hero-villa.jpg",
  ogImageAlt: "SUNSHINE INFRA – Saad Nadaf Architects architectural residence (Placeholder)",
  home: {
    title: "SUNSHINE INFRA – Saad Nadaf Architects | Architecture, Interiors & Civil Construction",
    description:
      "SUNSHINE INFRA – Saad Nadaf Architects is an architecture, interior design, and civil construction studio crafting residential and commercial spaces with quiet precision.",
  },
  about: {
    title: "About Us",
    description:
      "Learn about the studio philosophy, vision, mission, and integrated architectural and civil engineering approach of SUNSHINE INFRA – Saad Nadaf Architects.",
  },
  services: {
    title: "Services",
    description:
      "Integrated residential architecture, commercial design, interior design, and turnkey civil construction services by SUNSHINE INFRA – Saad Nadaf Architects.",
  },
  projects: {
    title: "Projects",
    description:
      "Explore residential, commercial, interior design, and civil construction commissions by SUNSHINE INFRA – Saad Nadaf Architects.",
  },
  team: {
    title: "Our Team",
    description:
      "Meet the architects, interior designers, and civil engineers at SUNSHINE INFRA – Saad Nadaf Architects.",
  },
  contact: {
    title: "Contact Us",
    description:
      "Start a project enquiry with SUNSHINE INFRA – Saad Nadaf Architects via our online enquiry form, email, or WhatsApp.",
  },
  portal: {
    title: "Portal Login",
    description:
      "Client and Studio Management Portal information for SUNSHINE INFRA – Saad Nadaf Architects.",
  },
  privacyPolicy: {
    title: "Privacy Policy (Draft)",
    description:
      "Draft Privacy Policy explaining how SUNSHINE INFRA – Saad Nadaf Architects collects, uses, and protects enquiry information.",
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
      "Accessibility commitment and studio contact information for SUNSHINE INFRA – Saad Nadaf Architects.",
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
  lastUpdatedPlaceholder: "[LAST UPDATED DATE PLACEHOLDER — e.g., 17 December 2026]",
  retentionPeriodPlaceholder:
    "[RETENTION PERIOD PLACEHOLDER — e.g., 24 months for unaccepted enquiries or as required by applicable law, pending owner confirmation]",
  governingLawPlaceholder: "[GOVERNING LAW]",
};

export const HOME_CONTENT = {
  hero: {
    eyebrow: "Saad Nadaf Architects",
    headline: "Designing spaces with quiet precision",
    subheadline:
      "Architecture, interior design, and civil construction shaped around light, proportion, and enduring craft.",
    primaryCta: { label: "Explore Projects", href: "/projects" },
    secondaryCta: { label: "Start a Project", href: "/contact#enquiry" },
    image: "/images/hero-villa.jpg",
    imageAlt: "Architectural residence bathed in warm golden hour light (Placeholder visual)",
    isPlaceholder: true,
  },
  studioIntro: {
    eyebrow: "Studio Philosophy",
    headline:
      "We approach architecture as a calm dialogue between site, structure, and tactile material—crafting spaces that age with quiet grace.",
    body: "From initial spatial concept to disciplined civil execution, SUNSHINE INFRA – Saad Nadaf Architects unites design vision and build rigour under one studio roof.",
    ctaLabel: "Read our story",
    ctaHref: "/about",
  },
  expertiseSection: {
    eyebrow: "Expertise",
    title: "Integrated disciplines",
    description:
      "Four core practices working in concert to deliver cohesive residential, commercial, and interior environments.",
  },
  selectedWorkSection: {
    eyebrow: "Selected Work",
    title: "Recent commissions",
    ctaLabel: "View all projects",
    ctaHref: "/projects",
  },
  processSection: {
    eyebrow: "Methodology",
    title: "From sketch to structure",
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
          "Technical documentation, material schedules, and structural engineering alignment.",
      },
      {
        number: "03",
        title: "Coordination",
        description:
          "Seamless consultant, craftsperson, and site-logistics orchestration across every phase.",
      },
      {
        number: "04",
        title: "Execution",
        description:
          "Disciplined civil construction and interior finishing delivered with quiet precision.",
      },
    ] as ProcessStage[],
  },
  teamSection: {
    eyebrow: "The Studio",
    title: "Leadership & practice",
    description:
      "A focused multidisciplinary practice of architects, interior designers, and civil engineers.",
    ctaLabel: "Meet the team",
    ctaHref: "/team",
  },
  ctaBand: {
    eyebrow: "New Commissions",
    headline: "Let's discuss your next project",
    ctaLabel: "Start a Project",
    ctaHref: "/contact#enquiry",
  },
};

export const EXPERTISE_DISCIPLINES: ExpertiseDiscipline[] = [
  {
    number: "01",
    slug: "residential",
    title: "Residential",
    filterKey: "Residential",
    shortDescription:
      "Private villas and serene homes shaped around natural daylight and enduring proportion.",
    eyebrow: "Discipline 01",
    heroTitle: "Residential Architecture",
    heroSummary:
      "Homes, villas, bungalows, and multi-family residences designed for calm daily living, climate responsiveness, and timeless structural honesty.",
    overview: [
      "Every residential commission begins with orientation, wind movement, and how light travels through living volumes across the day. Rather than imposing decorative excess, we compose courtyards, deep overhangs, and tactile walls that settle naturally into their site.",
      "Our studio supports homeowners from feasibility and spatial layout through facade elevations, structural coordination, and full turnkey construction.",
    ],
    deliverables: [
      "Site analysis, zoning study, and spatial programming",
      "Concept massing, floor layouts, and architectural elevations",
      "3D visualization and natural daylight studies",
      "Working drawings, structural coordination, and turnkey execution",
    ],
    typologies: [
      "Custom Private Villas",
      "Courtyard Bungalows",
      "Urban Townhouses",
      "Boutique Apartment Buildings",
    ],
    image: "/images/project-courtyard-villa.jpg",
    imageAlt: "Placeholder residential courtyard villa elevation",
    isPlaceholder: true,
  },
  {
    number: "02",
    slug: "commercial",
    title: "Commercial",
    filterKey: "Commercial",
    shortDescription:
      "Boutique offices, galleries, and hospitality spaces defined by architectural clarity.",
    eyebrow: "Discipline 02",
    heroTitle: "Commercial Architecture",
    heroSummary:
      "Workplaces, retail pavilions, showrooms, and commercial buildings engineered for brand presence, spatial flow, and operational longevity.",
    overview: [
      "Commercial architecture must balance civic presence with efficient floor plates and enduring maintenance profiles. We craft workplaces and retail environments that elevate occupant wellbeing while presenting a composed architectural identity.",
      "From core-and-shell commercial complexes to bespoke studio headquarters, our drawings unify structural clarity with facade craft and service integration.",
    ],
    deliverables: [
      "Commercial feasibility and circulation planning",
      "Core-and-shell design and facade engineering",
      "Workplace, retail, and showroom spatial layouts",
      "MEP coordination and code-compliant construction documentation",
    ],
    typologies: [
      "Boutique Office Buildings",
      "Retail Flagships & Showrooms",
      "Galleries & Cultural Pavilions",
      "Mixed-Use Commercial Developments",
    ],
    image: "/images/project-atrium-pavilion.jpg",
    imageAlt: "Placeholder commercial atrium pavilion",
    isPlaceholder: true,
  },
  {
    number: "03",
    slug: "interior-design",
    title: "Interior Design",
    filterKey: "Interior",
    shortDescription:
      "Bespoke joinery, stone curation, and tactile surfaces composed for daily calm.",
    eyebrow: "Discipline 03",
    heroTitle: "Interior Design",
    heroSummary:
      "Living rooms, bedrooms, kitchens, custom millwork, lighting design, and material curation crafted as an uninterrupted extension of the architecture.",
    overview: [
      "We treat interiors not as surface styling, but as an architectural composition of volume, acoustic quiet, and honest material pairings—natural stone, warm timber, lime plaster, and brushed metals.",
      "Each room is detailed down to cabinetry reveals, lighting temperature, hardware, and bespoke furniture placement prior to fabrication.",
    ],
    deliverables: [
      "Space planning and furniture layouts",
      "Material, stone, timber, and finish curation boards",
      "3D photorealistic interior renders and lighting plans",
      "Custom joinery, kitchen, and wardrobe shop drawings",
    ],
    typologies: [
      "Living & Dining Volumes",
      "Primary Suites & Bedrooms",
      "Architectural Kitchens",
      "Executive Suites & Hospitality Interiors",
    ],
    image: "/images/project-atelier-interiors.jpg",
    imageAlt: "Placeholder editorial interior design living space",
    isPlaceholder: true,
  },
  {
    number: "04",
    slug: "civil-construction",
    title: "Civil Construction",
    filterKey: "Civil",
    shortDescription:
      "Turnkey structural engineering and site execution held to exacting architectural standards.",
    eyebrow: "Discipline 04",
    heroTitle: "Civil Construction & Execution",
    heroSummary:
      "Disciplined construction coordination, structural execution, daily site monitoring, and transparent quality processes that protect the architectural intent.",
    overview: [
      "Great design relies on disciplined site execution. Because SUNSHINE INFRA integrates civil construction alongside architectural practice, drawings translate cleanly from studio table to poured concrete, masonry, and fine finishes.",
      "Our site engineering teams maintain structured checklists, material testing records, contractor coordination, and stage-wise quality inspections.",
    ],
    deliverables: [
      "Foundation, RCC framing, and structural execution",
      "Construction scheduling, BOQ management, and material procurement",
      "Daily site supervision, checklists, and quality assurance",
      "Waterproofing, MEP rough-ins, and final handover inspections",
    ],
    typologies: [
      "Turnkey Residential Builds",
      "Commercial Structural Shells",
      "Structural Retrofits & Extensions",
      "Site Infrastructure & Hardscaping",
    ],
    image: "/images/project-limestone-terrace.jpg",
    imageAlt: "Placeholder civil construction limestone terrace structure",
    isPlaceholder: true,
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    slug: "courtyard-villa-residence",
    title: "Courtyard Villa Residence",
    category: "Residential",
    filterCategory: "Residential",
    status: "Completed",
    location: "Location Placeholder",
    year: "Placeholder Year",
    area: "Area Placeholder",
    scope: ["Architectural Design", "Landscape Integration", "Turnkey Civil Execution"],
    summary:
      "A two-storey private residence organized around a shaded central courtyard, limestone colonnades, and passive cross-ventilation.",
    description: [
      "PLACEHOLDER PROJECT RECORD — Designed as an inward-looking sanctuary, this courtyard villa frames filtered daylight across travertine floors and textured plaster walls.",
      "Deep cantilevered eaves temper afternoon heat while connecting primary living spaces directly to planted garden terraces.",
    ],
    materials: ["Honed Limestone", "Architectural Concrete", "Seasoned Teak", "Lime Plaster"],
    coverImage: "/images/project-courtyard-villa.jpg",
    coverImageAlt: "Courtyard Villa Residence exterior perspective (Placeholder)",
    aspectVariant: "wide",
    gallery: [
      {
        src: "/images/project-courtyard-villa.jpg",
        alt: "Primary courtyard elevation (Placeholder)",
        caption: "South courtyard facade and shaded veranda (Placeholder)",
      },
      {
        src: "/images/project-atelier-interiors.jpg",
        alt: "Living pavilion interior (Placeholder)",
        caption: "Double-height living room opening onto the garden (Placeholder)",
      },
    ],
    featuredOnHome: true,
    isPlaceholder: true,
  },
  {
    slug: "atelier-residence-interiors",
    title: "Atelier Residence Interiors",
    category: "Interior Design",
    filterCategory: "Interior",
    status: "Completed",
    location: "Location Placeholder",
    year: "Placeholder Year",
    area: "Area Placeholder",
    scope: ["Interior Architecture", "Custom Joinery", "Lighting & Finish Curation"],
    summary:
      "Calm residential interiors composed with monolithic stone counters, fluted oak cabinetry, and concealed architectural lighting.",
    description: [
      "PLACEHOLDER PROJECT RECORD — Crafted for quiet tactile richness, the interior palette pairs warm ivory mineral finishes with brushed brass details and custom timber millwork.",
      "Built-in storage keeps circulation clean and uncluttered, allowing daylight and natural grain to anchor every room.",
    ],
    materials: ["Brushed Limestone", "White Oak Millwork", "Aged Brass", "Bouclé Upholstery"],
    coverImage: "/images/project-atelier-interiors.jpg",
    coverImageAlt: "Atelier Residence Interiors living space (Placeholder)",
    aspectVariant: "standard",
    gallery: [
      {
        src: "/images/project-atelier-interiors.jpg",
        alt: "Main living lounge (Placeholder)",
        caption: "Bespoke seating and limestone hearth wall (Placeholder)",
      },
      {
        src: "/images/hero-villa.jpg",
        alt: "Terrace threshold at dusk (Placeholder)",
        caption: "Indoor-outdoor terrace transition (Placeholder)",
      },
    ],
    featuredOnHome: true,
    isPlaceholder: true,
  },
  {
    slug: "atrium-studio-pavilion",
    title: "Atrium Studio Pavilion",
    category: "Commercial",
    filterCategory: "Commercial",
    status: "Ongoing",
    location: "Location Placeholder",
    year: "Placeholder Year",
    area: "Area Placeholder",
    scope: ["Commercial Architecture", "Facade Engineering", "Workplace Planning"],
    summary:
      "A daylight-filled boutique office and gallery pavilion structured around a three-storey central atrium and timber louver screen.",
    description: [
      "PLACEHOLDER PROJECT RECORD — Conceived as a calm alternative to sealed glass towers, the Atrium Studio Pavilion brings diffused north light deep into studio workspaces.",
      "Currently in active structural and facade execution with coordinated MEP and acoustic ceiling systems.",
    ],
    materials: ["Exposed Concrete Frame", "Anodized Bronze Louvers", "Acoustic Timber", "Low-Iron Glazing"],
    coverImage: "/images/project-atrium-pavilion.jpg",
    coverImageAlt: "Atrium Studio Pavilion commercial facade (Placeholder)",
    aspectVariant: "standard",
    gallery: [
      {
        src: "/images/project-atrium-pavilion.jpg",
        alt: "Atrium pavilion street elevation (Placeholder)",
        caption: "Street-facing stone and bronze louver elevation (Placeholder)",
      },
      {
        src: "/images/project-limestone-terrace.jpg",
        alt: "Structural terrace framing (Placeholder)",
        caption: "Upper terrace colonnade during construction (Placeholder)",
      },
    ],
    featuredOnHome: true,
    isPlaceholder: true,
  },
  {
    slug: "limestone-terrace-house",
    title: "Limestone Terrace House",
    category: "Civil Construction",
    filterCategory: "Civil",
    status: "Concept",
    location: "Location Placeholder",
    year: "Placeholder Year",
    area: "Area Placeholder",
    scope: ["Structural Concept", "Civil Engineering", "Turnkey Cost & Execution Planning"],
    summary:
      "A stepped hillside structure utilizing retaining stone terraces, long-span post-tensioned slabs, and exposed architectural masonry.",
    description: [
      "PLACEHOLDER PROJECT RECORD — Engineered for a sloped terrain, this concept minimizes cut-and-fill excavation by stepping structural bays along natural contours.",
      "Detailed civil sequencing and waterproofing layers are integrated at concept stage to ensure durable execution.",
    ],
    materials: ["Split-Face Limestone", "Board-Formed Concrete", "Galvanized Steel", "Terracotta Screening"],
    coverImage: "/images/project-limestone-terrace.jpg",
    coverImageAlt: "Limestone Terrace House structural study (Placeholder)",
    aspectVariant: "wide",
    gallery: [
      {
        src: "/images/project-limestone-terrace.jpg",
        alt: "Stepped terrace model perspective (Placeholder)",
        caption: "Cantilevered structural bays and limestone retaining walls (Placeholder)",
      },
      {
        src: "/images/hero-villa.jpg",
        alt: "Evening massing study (Placeholder)",
        caption: "Massing and warm lighting study (Placeholder)",
      },
    ],
    featuredOnHome: true,
    isPlaceholder: true,
  },
  {
    slug: "sandstone-veranda-bungalow",
    title: "Sandstone Veranda Bungalow",
    category: "Residential",
    filterCategory: "Residential",
    status: "Ongoing",
    location: "Location Placeholder",
    year: "Placeholder Year",
    area: "Area Placeholder",
    scope: ["Architectural Design", "Interior Architecture", "Site Supervision"],
    summary:
      "A single-level family bungalow defined by wrap-around shaded verandas, clerestory ventilation, and warm sandstone plinths.",
    description: [
      "PLACEHOLDER PROJECT RECORD — Planned for effortless single-level accessibility, wide veranda corridors act as social thresholds between indoor rooms and mature trees.",
      "Currently progressing through superstructure masonry and roof slab finishing.",
    ],
    materials: ["Dressed Sandstone", "Lime Render", "Clay Roof Tiles", "Natural Timber"],
    coverImage: "/images/hero-villa.jpg",
    coverImageAlt: "Sandstone Veranda Bungalow exterior view (Placeholder)",
    aspectVariant: "standard",
    gallery: [
      {
        src: "/images/hero-villa.jpg",
        alt: "Veranda elevation (Placeholder)",
        caption: "Wrap-around veranda in warm afternoon light (Placeholder)",
      },
    ],
    featuredOnHome: false,
    isPlaceholder: true,
  },
  {
    slug: "monolith-gallery-showroom",
    title: "Monolith Gallery Showroom",
    category: "Commercial",
    filterCategory: "Commercial",
    status: "Concept",
    location: "Location Placeholder",
    year: "Placeholder Year",
    area: "Area Placeholder",
    scope: ["Commercial Concept", "Exhibition Interior Design", "Lighting Strategy"],
    summary:
      "A quiet architectural showroom featuring monolithic display plinths, vaulted plaster ceilings, and gallery-grade track illumination.",
    description: [
      "PLACEHOLDER PROJECT RECORD — Designed for tactile product curation, the showroom sequences visitors through compressed thresholds into high-volume exhibition bays.",
    ],
    materials: ["Microcement", "Brushed Aluminium", "Travertine Plinths", "Matte Plaster"],
    coverImage: "/images/project-atelier-interiors.jpg",
    coverImageAlt: "Monolith Gallery Showroom interior concept (Placeholder)",
    aspectVariant: "standard",
    gallery: [
      {
        src: "/images/project-atelier-interiors.jpg",
        alt: "Gallery display hall (Placeholder)",
        caption: "Exhibition bay and material library concept (Placeholder)",
      },
    ],
    featuredOnHome: false,
    isPlaceholder: true,
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "saad-nadaf",
    name: "Saad Nadaf",
    role: "Principal Architect",
    discipline: "Architecture & Studio Direction",
    bio: "Placeholder bio: Directs architectural vision, spatial proportion, client consultation, and overall studio commissions at SUNSHINE INFRA.",
    portraitImage: "",
    portraitAlt: "Portrait placeholder for Saad Nadaf, Principal Architect",
    isPlaceholder: true,
  },
  {
    id: "head-of-interiors",
    name: "Team Member Placeholder",
    role: "Head of Interiors",
    discipline: "Interior Design & Materiality",
    bio: "Placeholder bio: Curates bespoke materiality, custom joinery, lighting integration, and serene residential and commercial interior atmospheres.",
    portraitImage: "",
    portraitAlt: "Portrait placeholder for Head of Interiors",
    isPlaceholder: true,
  },
  {
    id: "lead-civil-engineer",
    name: "Team Member Placeholder",
    role: "Lead Civil Engineer",
    discipline: "Civil Construction & Structural Delivery",
    bio: "Placeholder bio: Oversees structural integrity, construction methodology, material quality control, and disciplined site execution.",
    portraitImage: "",
    portraitAlt: "Portrait placeholder for Lead Civil Engineer",
    isPlaceholder: true,
  },
  {
    id: "project-architect",
    name: "Team Member Placeholder",
    role: "Project Architect",
    discipline: "Technical Detailing & Coordination",
    bio: "Placeholder bio: Leads working drawings, consultant alignment, municipal documentation, and studio-to-site coordination.",
    portraitImage: "",
    portraitAlt: "Portrait placeholder for Project Architect",
    isPlaceholder: true,
  },
];

export const ABOUT_CONTENT = {
  eyebrow: "About the Studio",
  headline: "Architecture grounded in proportion, daylight, and disciplined construction.",
  intro:
    "SUNSHINE INFRA – Saad Nadaf Architects is a multidisciplinary architecture, interior design, and civil construction practice committed to crafting spaces that feel calm, enduring, and purposefully built.",
  storyTitle: "Studio Profile & Practice",
  storyParagraphs: [
    "PLACEHOLDER STUDIO STORY — Founded with the belief that thoughtful design and dependable engineering belong together, SUNSHINE INFRA unites architectural conception, interior detailing, and turnkey civil execution within a single accountable studio.",
    "From private residences and bespoke interiors to commercial buildings and structural execution, every commission is guided through clear communication, transparent documentation, and rigorous on-site supervision.",
  ],
  vision: {
    title: "Vision",
    body: "PLACEHOLDER VISION — To create tranquil, contextually responsive architecture and built environments whose clarity and craftsmanship endure for generations.",
  },
  mission: {
    title: "Mission",
    body: "PLACEHOLDER MISSION — To deliver integrated design and civil construction with honest materials, disciplined project management, and unwavering attention to client requirements.",
  },
  values: [
    {
      number: "01",
      title: "Spatial Restraint",
      description:
        "Proportion, natural light, and functional clarity take precedence over fleeting ornament.",
    },
    {
      number: "02",
      title: "Material Honesty",
      description:
        "Stone, timber, concrete, and lime finishes chosen for tactile warmth and graceful aging.",
    },
    {
      number: "03",
      title: "Single-Point Accountability",
      description:
        "Seamless alignment between architectural intent, structural drawings, and site execution.",
    },
    {
      number: "04",
      title: "Transparent Process",
      description:
        "Clear milestones, documented approvals, and structured progress updates at every stage.",
    },
  ],
};

export const ENQUIRY_SERVICES = [
  "Residential",
  "Commercial",
  "Interior Design",
  "Civil Construction",
  "Other",
] as const;

export type EnquiryServiceOption = (typeof ENQUIRY_SERVICES)[number];
