import axios from "axios";
import { API_BASE_URL } from "../constants/config";

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  user: AuthUser;
  expiresIn: number;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

const authApi = axios.create({
  baseURL: `${API_BASE_URL}/auth`,
  headers: {
    "Content-Type": "application/json",
  },
});

export async function register(
  request: RegisterRequest
): Promise<AuthResponse> {
  const response = await authApi.post<AuthResponse>("/register", request);

  if (response.data.token) {
    sessionStorage.setItem("solaraith_token", response.data.token);
  }

  return response.data;
}

export async function login(
  request: LoginRequest
): Promise<AuthResponse> {
  const response = await authApi.post<AuthResponse>("/login", request);

  if (response.data.token) {
    sessionStorage.setItem("solaraith_token", response.data.token);
  }

  return response.data;
}

export function logout(): void {
  sessionStorage.removeItem("solaraith_token");
}

export function getToken(): string | null {
  return sessionStorage.getItem("solaraith_token");
}

export function isAuthenticated(): boolean {
  return Boolean(getToken());
}

export async function getCurrentUser(): Promise<AuthUser> {
  const token = getToken();

  if (!token) {
    throw new Error("Authentication token is missing.");
  }

  const response = await axios.get<AuthUser>(
    `${API_BASE_URL}/auth/me`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
}
