export type Role = "ADMIN" | "USER";
export type TeamRole = "ADMIN" | "MANAGER" | "MEMBER";
export type TaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
export type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type ProjectStatus = "PLANNED" | "ACTIVE" | "COMPLETED" | "ARCHIVED";
export type SprintStatus = "PLANNED" | "ACTIVE" | "COMPLETED";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string | null;
  department?: string | null;
  skills: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMemberItem {
  id: string;
  role: TeamRole;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatar?: string | null;
    department?: string | null;
    skills: string[];
    role: Role;
    isActive: boolean;
  };
}

export interface Team {
  id: string;
  name: string;
  description?: string | null;
  projectId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeamWithStats extends Team {
  project: { id: string; name: string };
  _count: { members: number };
  members: Array<{ user: { id: string; name: string; avatar?: string | null } }>;
}

export interface TeamDetail extends Team {
  project: { id: string; name: string };
  members: TeamMemberItem[];
  _count: { members: number };
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  role?: Role;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

export interface Project {
  id: string;
  name: string;
  client?: string | null;
  description?: string | null;
  status: ProjectStatus;
  startDate?: string | null;
  endDate?: string | null;
  budget?: number | null;
  thumbnail?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectWithStats extends Project {
  totalTasks: number;
  completedTasks: number;
  _count: { sprints: number; members: number };
}

export interface ProjectDetail extends Project {
  members: Array<{
    id: string;
    role: string;
    user: { id: string; name: string; email: string; avatar?: string | null; role: string };
  }>;
  sprints: Array<
    Sprint & {
      tasks: Array<Task & { assignee?: { id: string; name: string; avatar?: string | null } | null }>;
    }
  >;
  _count: { members: number; sprints: number };
}

export interface Attachment {
  id: string;
  taskId: string;
  name: string;
  url: string;
  mimeType: string;
  size: number;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: Priority;
  storyPoints?: number | null;
  estimate?: number | null;
  dueDate?: string | null;
  sprintId?: string | null;
  assigneeId?: string | null;
  parentId?: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskListItem extends Task {
  assignee?: { id: string; name: string; avatar?: string | null } | null;
  sprint?: {
    id: string;
    name: string;
    sprintNumber: number;
    project: { id: string; name: string };
  } | null;
  _count: { subtasks: number; attachments: number };
}

export interface Comment {
  id: string;
  content: string;
  taskId: string;
  userId: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
  user: { id: string; name: string; avatar?: string | null };
  replies: Comment[];
}

export interface ActivityLog {
  id: string;
  taskId: string;
  action: string;
  detail: string | null;
  createdAt: string;
  user: { id: string; name: string; avatar?: string | null };
}

export interface TaskDetail extends Task {
  assignee?: { id: string; name: string; email: string; avatar?: string | null } | null;
  createdBy: { id: string; name: string };
  sprint?: {
    id: string;
    name: string;
    sprintNumber: number;
    projectId: string;
    project: { id: string; name: string };
  } | null;
  subtasks: Array<{
    id: string;
    title: string;
    status: TaskStatus;
    priority: Priority;
    assigneeId?: string | null;
    assignee?: { id: string; name: string; avatar?: string | null } | null;
  }>;
  attachments: Attachment[];
  comments: Comment[];
  activityLogs: ActivityLog[];
  canApprove: boolean;
  _count: { subtasks: number; attachments: number; timeLogs: number };
}

export interface Sprint {
  id: string;
  name: string;
  sprintNumber: number;
  goal?: string | null;
  status: SprintStatus;
  startDate?: string | null;
  endDate?: string | null;
  order: number;
  projectId: string;
  createdAt: string;
  updatedAt: string;
}

export interface SprintWithStats extends Sprint {
  _count: { tasks: number };
  tasks: Array<Task & { assignee?: { id: string; name: string; avatar?: string | null } | null }>;
}

export interface SprintListItem extends Sprint {
  _count: { tasks: number };
  project: { id: string; name: string; client?: string | null };
}
