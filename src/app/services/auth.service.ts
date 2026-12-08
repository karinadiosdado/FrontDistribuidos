import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthResponse, User } from '../models/api.models';

export const API_URL = 'http://localhost:4000/api';
const TOKEN_KEY = 'cinestream_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  user = signal<User | null>(null);
  loading = signal<boolean>(true);

  constructor(private http: HttpClient) {
    void this.initAuth();
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  authHeaders(): HttpHeaders {
    const token = this.getToken();
    return token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : new HttpHeaders();
  }

  private async initAuth() {
    const token = this.getToken();
    if (!token) {
      this.loading.set(false);
      return;
    }
    try {
      const res = await firstValueFrom(
        this.http.get<AuthResponse>(`${API_URL}/auth/verify`, {
          headers: this.authHeaders(),
        }),
      );
      localStorage.setItem(TOKEN_KEY, res.token);
      this.user.set(res.user);
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      this.user.set(null);
    } finally {
      this.loading.set(false);
    }
  }

  async login(email: string, password: string) {
    const res = await firstValueFrom(
      this.http.post<AuthResponse>(`${API_URL}/auth/login`, {
        email,
        password,
      }),
    );
    localStorage.setItem(TOKEN_KEY, res.token);
    this.user.set(res.user);
    return res;
  }

  async register(payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
    birthDate?: string;
  }) {
    const res = await firstValueFrom(
      this.http.post<AuthResponse>(`${API_URL}/auth/register`, payload),
    );
    localStorage.setItem(TOKEN_KEY, res.token);
    this.user.set(res.user);
    return res;
  }

  async getProfile(): Promise<User> {
    const profile = await firstValueFrom(
      this.http.get<User>(`${API_URL}/auth/profile`, {
        headers: this.authHeaders(),
      }),
    );
    this.user.set(profile);
    return profile;
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    this.user.set(null);
  }
}

export function extractErrorMessage(err: unknown, fallback = 'Error inesperado'): string {
  const e = err as { error?: { message?: string | string[] }; message?: string };
  const raw = e?.error?.message;
  if (Array.isArray(raw)) return raw.join(', ');
  if (typeof raw === 'string') return raw;
  if (typeof e?.message === 'string') return e.message;
  return fallback;
}
