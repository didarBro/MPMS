import api from "../lib/axios";
import type { ApiResponse, Project, ProjectWithStats, ProjectDetail } from "../types";

export interface ProjectFilters {
  status?: string;
  client?: string;
  search?: string;
}

export interface CreateProjectPayload {
  name: string;
  client?: string;
  description?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  budget?: number;
  thumbnail?: string;
}

export const projectService = {
  async list(filters?: ProjectFilters): Promise<ProjectWithStats[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.set("status", filters.status);
    if (filters?.client) params.set("client", filters.client);
    if (filters?.search) params.set("search", filters.search);
    const query = params.toString();
    const { data } = await api.get<ApiResponse<ProjectWithStats[]>>(
      `/projects${query ? `?${query}` : ""}`
    );
    return data.data ?? [];
  },

  async listMy(filters?: ProjectFilters): Promise<ProjectWithStats[]> {
    const params = new URLSearchParams({ myProjects: "true" });
    if (filters?.status) params.set("status", filters.status);
    if (filters?.search) params.set("search", filters.search);
    const { data } = await api.get<ApiResponse<ProjectWithStats[]>>(`/projects?${params.toString()}`);
    return data.data ?? [];
  },

  async getById(id: string): Promise<ProjectDetail> {
    const { data } = await api.get<ApiResponse<ProjectDetail>>(`/projects/${id}`);
    return data.data!;
  },

  async create(payload: CreateProjectPayload): Promise<Project> {
    const { data } = await api.post<ApiResponse<Project>>("/projects", payload);
    return data.data!;
  },

  async update(id: string, payload: Partial<CreateProjectPayload>): Promise<Project> {
    const { data } = await api.patch<ApiResponse<Project>>(`/projects/${id}`, payload);
    return data.data!;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/projects/${id}`);
  },
};
