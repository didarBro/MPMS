export const API_ROUTES = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    LOGOUT: "/auth/logout",
    REFRESH: "/auth/refresh",
    ME: "/auth/me",
  },
  PROJECTS: "/projects",
  SPRINTS: "/sprints",
  TASKS: "/tasks",
  TEAMS: "/teams",
  TIME_LOGS: "/time-logs",
  USERS: "/users",
} as const;

export const ROLE = {
  ADMIN: "ADMIN",
  USER: "USER",
} as const;

export const TASK_STATUS_LABELS: Record<string, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "In Review",
  DONE: "Done",
};

export const PRIORITY_LABELS: Record<string, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  CRITICAL: "Critical",
};
