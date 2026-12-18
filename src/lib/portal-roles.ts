export type PortalRole =
  | "owner"
  | "office_manager"
  | "architect"
  | "civil_engineer"
  | "site_supervisor"
  | "accountant"
  | "client";

export type PortalModule =
  | "dashboard"
  | "enquiries"
  | "projects"
  | "site_reports"
  | "checklists"
  | "materials"
  | "labour"
  | "drawings"
  | "clients"
  | "accounts"
  | "team"
  | "calendar"
  | "reports"
  | "settings"
  | "client_projects";

export interface RoleDefinition {
  name: PortalRole;
  label: string;
  modules: PortalModule[];
  isAdmin: boolean;
  requiresMfa: boolean;
}

export const PORTAL_ROLES: Record<PortalRole, RoleDefinition> = {
  owner: {
    name: "owner",
    label: "Super Admin / Owner",
    modules: [
      "dashboard",
      "enquiries",
      "projects",
      "site_reports",
      "checklists",
      "materials",
      "labour",
      "drawings",
      "clients",
      "accounts",
      "team",
      "calendar",
      "reports",
      "settings",
    ],
    isAdmin: true,
    requiresMfa: true,
  },
  office_manager: {
    name: "office_manager",
    label: "Office Manager",
    modules: ["dashboard", "enquiries", "clients", "projects", "calendar", "team", "reports"],
    isAdmin: true,
    requiresMfa: false,
  },
  architect: {
    name: "architect",
    label: "Architect",
    modules: ["dashboard", "projects", "drawings", "clients"],
    isAdmin: true,
    requiresMfa: false,
  },
  civil_engineer: {
    name: "civil_engineer",
    label: "Civil Engineer",
    modules: ["dashboard", "projects", "site_reports", "checklists", "materials"],
    isAdmin: true,
    requiresMfa: false,
  },
  site_supervisor: {
    name: "site_supervisor",
    label: "Site Supervisor",
    modules: ["dashboard", "projects", "site_reports", "labour", "checklists", "materials"],
    isAdmin: true,
    requiresMfa: false,
  },
  accountant: {
    name: "accountant",
    label: "Accountant",
    modules: ["dashboard", "accounts", "reports"],
    isAdmin: true,
    requiresMfa: false,
  },
  client: {
    name: "client",
    label: "Client",
    modules: ["dashboard", "client_projects"],
    isAdmin: false,
    requiresMfa: false,
  },
};

export function canManageProjects(role: PortalRole): boolean {
  return (
    role === "owner" ||
    role === "office_manager" ||
    role === "architect" ||
    role === "civil_engineer"
  );
}

export function canViewProjectsModule(role: PortalRole): boolean {
  const modules = PORTAL_ROLES[role]?.modules ?? [];
  return modules.includes("projects") || modules.includes("client_projects");
}

export function canManageEnquiries(role: PortalRole): boolean {
  return PORTAL_ROLES[role]?.modules.includes("enquiries") ?? false;
}
