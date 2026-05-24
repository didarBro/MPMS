import api from "../lib/axios";
import type { ApiResponse, SprintWithStats, SprintListItem, Sprint } from "../types";

export interface CreateSprintPayload {
  name: string;
  goal?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}

export const sprintService = {
  async listAll(filters?: { projectId?: string; status?: string }): Promise<SprintListItem[]> {
    const params = new URLSearchParams();
    if (filters?.projectId) params.set("projectId", filters.projectId);
    if (filters?.status) params.set("status", filters.status);
    const q = params.toString();
    const { data } = await api.get<ApiResponse<SprintListItem[]>>(`/sprints${q ? `?${q}` : ""}`);
    return data.data ?? [];
  },

  async listByProject(projectId: string): Promise<SprintWithStats[]> {
    const { data } = await api.get<ApiResponse<SprintWithStats[]>>(
      `/projects/${projectId}/sprints`
    );
    return data.data ?? [];
  },

  async create(projectId: string, payload: CreateSprintPayload): Promise<Sprint> {
    const { data } = await api.post<ApiResponse<Sprint>>(
      `/projects/${projectId}/sprints`,
      payload
    );
    return data.data!;
  },

  async update(id: string, payload: Partial<CreateSprintPayload>): Promise<Sprint> {
    const { data } = await api.patch<ApiResponse<Sprint>>(`/sprints/${id}`, payload);
    return data.data!;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/sprints/${id}`);
  },

  async reorder(projectId: string, orderedIds: string[]): Promise<void> {
    await api.patch(`/projects/${projectId}/sprints/reorder`, { orderedIds });
  },
};
