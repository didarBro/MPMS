import api from "../lib/axios";
import type { LoginCredentials, RegisterCredentials, AuthResponse, User } from "../types";

export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const { data } = await api.post<{ data: AuthResponse }>("/auth/login", credentials);
    return data.data;
  },

  register: async (credentials: RegisterCredentials): Promise<AuthResponse> => {
    const { data } = await api.post<{ data: AuthResponse }>("/auth/register", credentials);
    return data.data;
  },

  logout: async (): Promise<void> => {
    await api.post("/auth/logout");
  },

  getMe: async (): Promise<User> => {
    const { data } = await api.get<{ data: { user: User } }>("/auth/me");
    return data.data.user;
  },
};
