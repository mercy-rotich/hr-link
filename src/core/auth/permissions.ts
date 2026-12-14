export type Role = "hr" | "manager" | "employee";

export type Capability =
  | "employees.view"
  | "employees.manage"
  | "payroll.manage"
  | "leave.approve"
  | "leave.viewAll"
  | "recruitment.view"
  | "recruitment.manage"
  | "performance.review"
  | "performance.viewAll"
  | "training.manage"
  | "reports.view"
  | "settings.manage";

const matrix: Record<Role, Capability[]> = {
  hr: [
    "employees.view", "employees.manage", "payroll.manage", "leave.approve", "leave.viewAll",
    "recruitment.view", "recruitment.manage", "performance.review", "performance.viewAll",
    "training.manage", "reports.view", "settings.manage",
  ],
  manager: ["employees.view", "leave.approve", "recruitment.view", "performance.review"],
  employee: [],
};

export function can(role: Role, capability: Capability) {
  return matrix[role].includes(capability);
}

export const ROLE_LABEL: Record<Role, string> = { hr: "HR Administrator", manager: "Line Manager", employee: "Employee" };
