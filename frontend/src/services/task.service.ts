import api from "../lib/axios";
import type { ApiResponse, TaskListItem, TaskDetail, Attachment, Comment } from "../types";

export interface TaskFilters {
  projectId?: string;
  sprintId?: string;
  assigneeId?: string;
  status?: string;
  priority?: string;
  search?: string;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  status?: string;
  priority?: string;
  storyPoints?: number;
  estimate?: number;
  dueDate?: string;
  sprintId?: string;
  assigneeId?: string;
  parentId?: string;
}

const BACKEND = process.env.NEXT_PUBLIC_API_URL?.replace("/api/v1", "") ?? "http://localhost:5000";

export function attachmentUrl(url: string): string {
  if (url.startsWith("http")) return url;
  return `${BACKEND}${url}`;
}

export const taskService = {
  async list(filters?: TaskFilters): Promise<TaskListItem[]> {
    const params = new URLSearchParams();
    if (filters?.projectId) params.set("projectId", filters.projectId);
    if (filters?.sprintId) params.set("sprintId", filters.sprintId);
    if (filters?.assigneeId) params.set("assigneeId", filters.assigneeId);
    if (filters?.status) params.set("status", filters.status);
    if (filters?.priority) params.set("priority", filters.priority);
    if (filters?.search) params.set("search", filters.search);
    const q = params.toString();
    const { data } = await api.get<ApiResponse<TaskListItem[]>>(`/tasks${q ? `?${q}` : ""}`);
    return data.data ?? [];
  },

  async getById(id: string): Promise<TaskDetail> {
    const { data } = await api.get<ApiResponse<TaskDetail>>(`/tasks/${id}`);
    return data.data!;
  },

  async create(payload: CreateTaskPayload): Promise<TaskDetail> {
    const { data } = await api.post<ApiResponse<TaskDetail>>("/tasks", payload);
    return data.data!;
  },

  async update(id: string, payload: Partial<CreateTaskPayload>): Promise<TaskDetail> {
    const { data } = await api.patch<ApiResponse<TaskDetail>>(`/tasks/${id}`, payload);
    return data.data!;
  },

  async updateStatus(id: string, status: string): Promise<void> {
    await api.patch(`/tasks/${id}/status`, { status });
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },

  async uploadAttachment(taskId: string, file: File): Promise<Attachment> {
    const form = new FormData();
    form.append("file", file);
    const { data } = await api.post<ApiResponse<Attachment>>(
      `/tasks/${taskId}/attachments`,
      form,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return data.data!;
  },

  async deleteAttachment(taskId: string, attachmentId: string): Promise<void> {
    await api.delete(`/tasks/${taskId}/attachments/${attachmentId}`);
  },

  async addComment(taskId: string, content: string, parentId?: string): Promise<Comment> {
    const { data } = await api.post<ApiResponse<Comment>>(`/tasks/${taskId}/comments`, {
      content,
      parentId,
    });
    return data.data!;
  },

  async deleteComment(taskId: string, commentId: string): Promise<void> {
    await api.delete(`/tasks/${taskId}/comments/${commentId}`);
  },
};
