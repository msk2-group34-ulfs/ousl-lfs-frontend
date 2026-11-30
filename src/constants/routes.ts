// Centralized route paths for navigation and auth guards
export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  dashboard: "/dashboard",
  items: "/items",
  reportLost: "/items/report-lost",
  reportFound: "/items/report-found",
  claims: "/claims",
  newClaim: "/claims/new",
  matches: "/matches",
  notificationSettings: "/settings/notifications",
  adminInventory: "/admin",
  adminClaims: "/admin/claims",
  adminCommunications: "/admin/communications",
  adminReports: "/admin/reports",
} as const;