import api from "../lib/axios";
import type { ApiResponse, Team, TeamWithStats, TeamDetail, TeamMemberItem, TeamRole } from "../types";

export interface CreateTeamPayload {
  name: string;
  description?: string;
  projectId: string;
}

export interface UpdateTeamPayload {
  name?: string;
  description?: string | null;
}

export interface AddMemberPayload {
  userId: string;
  role?: TeamRole;
}

export const teamService = {
  async list(filters?: { projectId?: string; search?: string }): Promise<TeamWithStats[]> {
    const params = new URLSearchParams();
    if (filters?.projectId) params.set("projectId", filters.projectId);
    if (filters?.search) params.set("search", filters.search);
    const q = params.toString();
    const { data } = await api.get<ApiResponse<TeamWithStats[]>>(`/teams${q ? `?${q}` : ""}`);
    return data.data ?? [];
  },

  async getById(id: string): Promise<TeamDetail> {
    const { data } = await api.get<ApiResponse<TeamDetail>>(`/teams/${id}`);
    return data.data!;
  },

  async create(payload: CreateTeamPayload): Promise<TeamDetail> {
    const { data } = await api.post<ApiResponse<TeamDetail>>("/teams", payload);
    return data.data!;
  },

  async update(id: string, payload: UpdateTeamPayload): Promise<TeamDetail> {
    const { data } = await api.patch<ApiResponse<TeamDetail>>(`/teams/${id}`, payload);
    return data.data!;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/teams/${id}`);
  },

  async addMember(teamId: string, payload: AddMemberPayload): Promise<TeamMemberItem> {
    const { data } = await api.post<ApiResponse<TeamMemberItem>>(
      `/teams/${teamId}/members`,
      payload
    );
    return data.data!;
  },

  async updateMemberRole(teamId: string, memberId: string, role: TeamRole): Promise<TeamMemberItem> {
    const { data } = await api.patch<ApiResponse<TeamMemberItem>>(
      `/teams/${teamId}/members/${memberId}`,
      { role }
    );
    return data.data!;
  },

  async removeMember(teamId: string, memberId: string): Promise<void> {
    await api.delete(`/teams/${teamId}/members/${memberId}`);
  },
};
