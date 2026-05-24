import api from "../lib/axios";
import type { ApiResponse } from "../types";

export interface ReportSummary {
  totalProjects: number;
  activeProjects: number;
  totalTasks: number;
  completedTasks: number;
  totalLoggedHours: number;
  overallProgress: number;
}

export interface ProjectReport {
  id: string;
  name: string;
  client: string | null;
  status: string;
  budget: number | null;
  startDate: string | null;
  endDate: string | null;
  totalTasks: number;
  doneTasks: number;
  inProgressTasks: number;
  inReviewTasks: number;
  todoTasks: number;
  percentComplete: number;
  estimatedHours: number;
  loggedHours: number;
}

export interface UserReport {
  id: string;
  name: string;
  email: string;
  department: string | null;
  totalAssigned: number;
  completedTasks: number;
  inProgressTasks: number;
  criticalOpen: number;
  loggedHours: number;
  completionRate: number;
}

export interface ReportsData {
  summary: ReportSummary;
  projects: ProjectReport[];
  users: UserReport[];
}

export const reportService = {
  async getAll(): Promise<ReportsData> {
    const { data } = await api.get<ApiResponse<ReportsData>>("/reports");
    return data.data!;
  },
};
