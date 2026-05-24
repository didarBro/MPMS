import api from "../lib/axios";
import type { ApiResponse, User } from "../types";

export interface UserListItem {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role?: "ADMIN" | "USER";
  department?: string;
  skills?: string[];
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  role?: "ADMIN" | "USER";
  department?: string | null;
  skills?: string[];
  isActive?: boolean;
}

export interface UserFilters {
  search?: string;
  role?: string;
  department?: string;
  isActive?: string;
}

export const userService = {
  /** Minimal list used by task drawer (assignee dropdown) */
  async list(): Promise<UserListItem[]> {
    const { data } = await api.get<ApiResponse<UserListItem[]>>("/auth/users");
    return data.data ?? [];
  },

  /** Full user list for member management UI */
  async listFull(filters?: UserFilters): Promise<User[]> {
    const params = new URLSearchParams();
    if (filters?.search) params.set("search", filters.search);
    if (filters?.role) params.set("role", filters.role);
    if (filters?.department) params.set("department", filters.department);
    if (filters?.isActive !== undefined) params.set("isActive", filters.isActive);
    const q = params.toString();
    const { data } = await api.get<ApiResponse<User[]>>(`/users${q ? `?${q}` : ""}`);
    return data.data ?? [];
  },

  async getById(id: string): Promise<User> {
    const { data } = await api.get<ApiResponse<User>>(`/users/${id}`);
    return data.data!;
  },

  async create(payload: CreateUserPayload): Promise<User> {
    const { data } = await api.post<ApiResponse<User>>("/users", payload);
    return data.data!;
  },

  async update(id: string, payload: UpdateUserPayload): Promise<User> {
    const { data } = await api.patch<ApiResponse<User>>(`/users/${id}`, payload);
    return data.data!;
  },

  async changePassword(id: string, password: string): Promise<void> {
    await api.patch(`/users/${id}/password`, { password });
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/users/${id}`);
  },
};
