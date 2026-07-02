// =====================================================================
// FEATURE CATALOG — the master list of toggleable modules.
// Super Admin decides which of these each PLAN includes.
// School Admin decides which of the plan's modules each ROLE can use.
// This file is import-safe on both server and client (pure data).
// =====================================================================

// roles: which roles can ever consume this feature.
// A single page usually serves multiple roles and branches internally.
export const FEATURES = [
  { key: "students",    route: "/dashboard/students", icon: "students",    emoji: "🎓", label: "Students",      roles: ["school_admin", "teacher"], labels: { teacher: "My Students" } },
  { key: "attendance",  route: "/dashboard/attendance", icon: "attendance",  emoji: "📅", label: "Attendance",    roles: ["school_admin", "teacher", "student", "parent"], labels: { student: "My Attendance", parent: "Attendance" } },
  { key: "exams",       route: "/dashboard/exams", icon: "exams",       emoji: "📝", label: "Examinations",  roles: ["school_admin", "teacher", "student", "parent"], labels: { teacher: "Marks Entry", student: "Results", parent: "Results" } },
  { key: "fees",        route: "/dashboard/fees", icon: "fees",        emoji: "💳", label: "Fees",          roles: ["school_admin", "student", "parent"], labels: { student: "My Fees", parent: "Fee Payment" } },
  { key: "timetable",   route: "/dashboard/timetable", icon: "timetable",   emoji: "🗓️", label: "Timetable",     roles: ["school_admin", "teacher", "student"] },
  { key: "materials",   route: "/dashboard/materials", icon: "materials",   emoji: "📚", label: "Study Material",roles: ["school_admin", "teacher", "student"] },
  { key: "assignments", route: "/dashboard/assignments", icon: "assignments", emoji: "📋", label: "Assignments",   roles: ["school_admin", "teacher", "student"] },
  { key: "messaging",   route: "/dashboard/messages", icon: "messaging",    emoji: "💬", label: "Messages",      roles: ["school_admin", "teacher", "student", "parent"] },
  { key: "library",     route: "/dashboard/library", icon: "library",     emoji: "📖", label: "Library",       roles: ["school_admin"] },
  { key: "transport",   route: "/dashboard/transport", icon: "transport",   emoji: "🚌", label: "Transport",     roles: ["school_admin"] },
  { key: "hostel",      route: "/dashboard/hostel", icon: "hostel",      emoji: "🏨", label: "Hostel",        roles: ["school_admin"] },
  { key: "reports",     route: "/dashboard/reports", icon: "reports",     emoji: "📈", label: "Reports",       roles: ["school_admin"] },
];

export const FEATURE_MAP = Object.fromEntries(FEATURES.map((f) => [f.key, f]));
export const ALL_FEATURE_KEYS = FEATURES.map((f) => f.key);

// Features that apply to a given role (used to build the school admin's
// per-role permission editor).
export function featuresForRole(role) {
  return FEATURES.filter((f) => f.roles.includes(role));
}

// The label a feature shows in a given role's sidebar.
export function featureLabel(feature, role) {
  return (feature.labels && feature.labels[role]) || feature.label;
}

// ---------------------------------------------------------------------
// EFFECTIVE FEATURES — the single source of truth for what a user sees.
//   plan.features      -> what the school's membership includes
//   school.rolePermissions[role] -> what the admin allowed for that role
// ---------------------------------------------------------------------
export function effectiveFeatures(session, school, plan) {
  if (!session) return [];
  if (session.role === "super") return []; // super uses a fixed platform nav

  const planSet = new Set(plan?.features || []);

  // School admin sees every plan module that applies to admins.
  if (session.role === "school_admin") {
    return FEATURES.filter((f) => planSet.has(f.key) && f.roles.includes("school_admin")).map((f) => f.key);
  }

  // Teacher / student / parent: plan ∩ admin-allowed ∩ feature-supports-role
  const role = session.role;
  const allowed = new Set((school?.rolePermissions && school.rolePermissions[role]) || []);
  return FEATURES.filter((f) => planSet.has(f.key) && allowed.has(f.key) && f.roles.includes(role)).map((f) => f.key);
}

// Default per-role permissions when a school adopts a plan: give each
// role every applicable module the plan offers (admin can trim later).
export function defaultRolePermissions(planFeatures) {
  const planSet = new Set(planFeatures || []);
  const perms = {};
  for (const role of ["teacher", "student", "parent"]) {
    perms[role] = featuresForRole(role).filter((f) => planSet.has(f.key)).map((f) => f.key);
  }
  return perms;
}

// ---------------------------------------------------------------------
// NAV — build the sidebar items for a session from its effective features.
// ---------------------------------------------------------------------
const SUPER_NAV = [
  { href: "/dashboard",               icon: "overview",     label: "Overview" },
  { href: "/dashboard/schools",       icon: "school",       label: "Schools" },
  { href: "/dashboard/plans",         icon: "membership",   label: "Memberships" },
  { href: "/dashboard/users",         icon: "users",        label: "Users" },
  { href: "/dashboard/revenue",       icon: "revenue",      label: "Revenue" },
  { href: "/dashboard/announcements", icon: "announcements",label: "Announcements" },
  { href: "/dashboard/system",        icon: "system",       label: "System" },
];

export function navItems(session, features) {
  if (session.role === "super") return SUPER_NAV;

  const items = [{ href: "/dashboard", icon: "dashboard", label: "Dashboard" }];
  for (const key of features) {
    const f = FEATURE_MAP[key];
    items.push({ href: f.route, icon: f.icon, label: featureLabel(f, session.role) });
  }
  if (session.role === "school_admin") {
    items.push({ href: "/dashboard/classes",     icon: "school",      label: "Classes" });
    items.push({ href: "/dashboard/subjects",    icon: "subjects",    label: "Subjects" });
    items.push({ href: "/dashboard/teachers",    icon: "teachers",    label: "Teachers" });
    items.push({ href: "/dashboard/staff",       icon: "staff",       label: "Staff" });
    items.push({ href: "/dashboard/permissions", icon: "permissions", label: "Role Access" });
    items.push({ href: "/dashboard/membership",  icon: "membership",  label: "Membership" });
  }
  items.push({ href: "/dashboard/announcements", icon: "announcements", label: "Announcements" });
  return items;
}
