export interface ServiceDiscipline {
  number: string;
  slug: string;
  title: string;
  filterKey:
    | "All"
    | "Residential"
    | "Commercial"
    | "Industrial"
    | "Interior"
    | "Civil & Engineering"
    | "VR";
  shortDescription: string;
  eyebrow: string;
  heroTitle: string;
  heroSummary: string;
  overview: string[];
  deliverables: string[];
  typologies: string[];
  image: string;
  imageAlt: string;
  /** Marked explicitly until real SUNSHINE INFRA photography is supplied */
  imageStatus: "image to be supplied" | "supplied";
}

export const SERVICES: ServiceDiscipline[] = [
  {
    number: "01",
    slug: "residential",
    title: "Residential",
    filterKey: "Residential",
    shortDescription:
      "Residential planning and design, houses, villas, apartments, renovations and residential construction.",
    eyebrow: "Service 01",
    heroTitle: "Residential Architecture & Construction",
    heroSummary:
      "Residential planning and design, houses, villas, apartments, renovations and residential construction.",
    overview: [
      "Every residential project begins with plot orientation, daylight movement, ventilation, and practical family circulation tailored to daily living.",
      "From concept layouts and structural coordination through renovations and turnkey residential construction, our studio guides homeowners cleanly from planning to handover.",
    ],
    deliverables: [
      "Site analysis and residential space planning",
      "Floor plans, elevations, and architectural massing",
      "Working drawings and structural coordination",
      "Renovation execution and turnkey residential construction",
    ],
    typologies: [
      "Private Houses & Villas",
      "Bungalows & Row Houses",
      "Apartment Developments",
      "Residential Renovations",
    ],
    image: "/images/project-courtyard-villa.webp",
    imageAlt: "Residential house and villa architecture design",
    imageStatus: "image to be supplied",
  },
  {
    number: "02",
    slug: "commercial",
    title: "Commercial",
    filterKey: "Commercial",
    shortDescription:
      "Commercial building design and construction, offices, retail spaces, showrooms and business premises.",
    eyebrow: "Service 02",
    heroTitle: "Commercial Design & Construction",
    heroSummary:
      "Commercial building design and construction, offices, retail spaces, showrooms and business premises.",
    overview: [
      "Commercial spaces demand clear frontage visibility, intuitive visitor movement, and dependable structural and service infrastructure.",
      "We plan and execute office buildings, retail spaces, showrooms, and business premises built for daily operational longevity.",
    ],
    deliverables: [
      "Commercial feasibility and circulation planning",
      "Core-and-shell building design and facade planning",
      "Showroom, retail, and workplace space layouts",
      "Construction execution and code-compliant documentation",
    ],
    typologies: [
      "Office Buildings",
      "Retail Spaces & Malls",
      "Showrooms",
      "Commercial Business Premises",
    ],
    image: "/images/project-atrium-pavilion.webp",
    imageAlt: "Commercial office building and retail premises",
    imageStatus: "image to be supplied",
  },
  {
    number: "03",
    slug: "industrial",
    title: "Industrial",
    filterKey: "Industrial",
    shortDescription:
      "Industrial facilities, warehouses, factories, sheds and functional industrial planning/construction.",
    eyebrow: "Service 03",
    heroTitle: "Industrial Facilities & Sheds",
    heroSummary:
      "Industrial facilities, warehouses, factories, sheds and functional industrial planning/construction.",
    overview: [
      "Industrial developments prioritize structural efficiency, clear spans, vehicle access, utility routing, and durable site construction.",
      "Our engineering and architectural planning covers functional warehouse layouts, manufacturing sheds, and industrial facility construction.",
    ],
    deliverables: [
      "Master site layout and operational workflow planning",
      "Industrial shed and warehouse structural design",
      "Foundation, flooring, and utility coordination drawings",
      "Site development and industrial civil execution",
    ],
    typologies: [
      "Manufacturing Factories",
      "Storage Warehouses",
      "Industrial Sheds",
      "Logistics & Utility Buildings",
    ],
    image: "/images/project-limestone-terrace.webp",
    imageAlt: "Industrial facility, warehouse, and shed planning",
    imageStatus: "image to be supplied",
  },
  {
    number: "04",
    slug: "architectural-design",
    title: "Architectural Design",
    filterKey: "All",
    shortDescription:
      "Concept design, space planning, 2D drawings, 3D elevations, façade design and working drawings.",
    eyebrow: "Service 04",
    heroTitle: "Architectural Design & Documentation",
    heroSummary:
      "Concept design, space planning, 2D drawings, 3D elevations, façade design and working drawings.",
    overview: [
      "Clear architectural documentation aligns client vision with site execution before work begins on the ground.",
      "We prepare balanced concept proposals, detailed 2D plans, proportional 3D elevations, façade compositions, and dimensionally coordinated working drawings.",
    ],
    deliverables: [
      "Concept development and functional space planning",
      "Detailed 2D architectural floor plans and sections",
      "3D exterior elevations and façade design",
      "Construction-ready architectural working drawings",
    ],
    typologies: [
      "Concept Studies & Massing",
      "2D Architectural Drafting",
      "3D Elevations & Facades",
      "Good-for-Construction Drawing Sets",
    ],
    image: "/images/hero-villa.webp",
    imageAlt: "Architectural plans, elevations, and 3D building design",
    imageStatus: "image to be supplied",
  },
  {
    number: "05",
    slug: "civil-engineering",
    title: "Civil & Engineering",
    filterKey: "Civil & Engineering",
    shortDescription:
      "Civil works, structural engineering coordination, site development, estimation, project planning and technical drawings.",
    eyebrow: "Service 05",
    heroTitle: "Civil & Structural Engineering",
    heroSummary:
      "Civil works, structural engineering coordination, site development, estimation, project planning and technical drawings.",
    overview: [
      "Dependable civil engineering protects project safety, material discipline, and schedule predictability on site.",
      "We coordinate structural design, site development, cost estimation, milestone planning, and technical engineering drawings across construction stages.",
    ],
    deliverables: [
      "Civil works execution and site development",
      "Structural engineering coordination and technical drawings",
      "Quantity estimation and project schedule planning",
      "Quality checks and reinforcement/masonry stage review",
    ],
    typologies: [
      "Turnkey Civil Construction",
      "Site Development & Earthworks",
      "Structural RCC Coordination",
      "Project Estimation & Planning",
    ],
    image: "/images/project-limestone-terrace.webp",
    imageAlt: "Civil construction works and structural engineering frame",
    imageStatus: "image to be supplied",
  },
  {
    number: "06",
    slug: "interior-design",
    title: "Interior Design",
    filterKey: "Interior",
    shortDescription:
      "Residential, commercial and office interiors, space planning, materials, furniture layouts and 3D visualisation.",
    eyebrow: "Service 06",
    heroTitle: "Interior Design & Space Planning",
    heroSummary:
      "Residential, commercial and office interiors, space planning, materials, furniture layouts and 3D visualisation.",
    overview: [
      "Thoughtful interiors bring cohesion between lighting, furniture ergonomics, material finishes, and built storage.",
      "We design residential, commercial, and office interiors with clear furniture layouts, curated finish palettes, and 3D visualisation prior to execution.",
    ],
    deliverables: [
      "Interior space planning and furniture layouts",
      "Material, finish, and surface specifications",
      "3D interior visualisation and lighting layouts",
      "Custom cabinetry and interior execution drawings",
    ],
    typologies: [
      "Living Rooms & Bedrooms",
      "Modular & Custom Kitchens",
      "Corporate Office Interiors",
      "Retail & Hospitality Interiors",
    ],
    image: "/images/project-atelier-interiors.webp",
    imageAlt: "Residential and commercial interior design living room",
    imageStatus: "image to be supplied",
  },
  {
    number: "07",
    slug: "bim",
    title: "BIM – Building Information Modelling",
    filterKey: "Civil & Engineering",
    shortDescription:
      "3D building information models, coordinated design, clash detection and construction documentation.",
    eyebrow: "Service 07",
    heroTitle: "BIM – Building Information Modelling",
    heroSummary:
      "3D building information models, coordinated design, clash detection and construction documentation.",
    overview: [
      "Building Information Modelling brings architectural geometry, structural systems, and building services into one coordinated 3D environment.",
      "Early clash detection and unified model documentation reduce rework during site execution and improve coordination across consultants.",
    ],
    deliverables: [
      "Integrated 3D Building Information Models (BIM)",
      "Cross-discipline design coordination",
      "Architecture, structure, and MEP clash detection",
      "Coordinated construction drawings and schedules",
    ],
    typologies: [
      "3D Coordinated BIM Models",
      "Clash Detection Audits",
      "Structural & MEP Coordination",
      "As-Built Documentation Models",
    ],
    image: "/images/project-atrium-pavilion.webp",
    imageAlt: "3D coordinated building information model view",
    imageStatus: "image to be supplied",
  },
  {
    number: "08",
    slug: "vr",
    title: "VR – Virtual Reality",
    filterKey: "VR",
    shortDescription:
      "Immersive project walkthroughs, virtual property tours and interactive design presentations.",
    eyebrow: "Service 08",
    heroTitle: "VR – Virtual Reality Walkthroughs",
    heroSummary:
      "Immersive project walkthroughs, virtual property tours and interactive design presentations.",
    overview: [
      "Virtual Reality lets homeowners, developers, and stakeholders experience real scale, proportions, and materials before excavation begins.",
      "We prepare interactive design presentations and immersive virtual tours so spatial decisions can be reviewed with confidence.",
    ],
    deliverables: [
      "Immersive 3D virtual project walkthroughs",
      "Interactive virtual property tours",
      "Pre-construction scale and finish review sessions",
      "Client and stakeholder presentation experiences",
    ],
    typologies: [
      "Residential Villa Walkthroughs",
      "Commercial & Showroom Previews",
      "Interior Design Virtual Tours",
      "Interactive Presentation Decks",
    ],
    image: "/images/hero-poster.webp",
    imageAlt: "Architectural virtual reality walkthrough preview",
    imageStatus: "image to be supplied",
  },
];
