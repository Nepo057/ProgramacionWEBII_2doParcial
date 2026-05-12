import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

export interface AuthUser {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono?: string | null;
  rol: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface RegisterNeedsVerification {
  needsVerification: true;
  correo: string;
  message?: string;
}

export type RegisterResult = AuthResponse | RegisterNeedsVerification;

export interface RegisterPayload {
  nombre: string;
  apellido: string;
  correo: string;
  telefono?: string;
  password: string;
}

export interface LoginPayload {
  correo: string;
  password: string;
}

const TOKEN_KEY = 'auth.token';
const USER_KEY = 'auth.user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:3000/api/auth';
  private http = inject(HttpClient);

  private tokenSignal = signal<string | null>(this.loadToken());
  private userSignal = signal<AuthUser | null>(this.loadUser());

  readonly token = this.tokenSignal.asReadonly();
  readonly user = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => !!this.tokenSignal() && !!this.userSignal());
  readonly displayName = computed(() => {
    const u = this.userSignal();
    if (!u) return '';
    return u.nombre?.trim() || u.correo;
  });

  register(payload: RegisterPayload): Observable<RegisterResult> {
    return this.http.post<RegisterResult>(`${this.apiUrl}/register`, payload);
  }

  login(payload: LoginPayload): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, payload)
      .pipe(tap((res) => this.persistSession(res)));
  }

  verifyEmail(correo: string, codigo: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/verify-email`, { correo, codigo })
      .pipe(tap((res) => this.persistSession(res)));
  }

  resendVerification(correo: string): Observable<{ ok: boolean; message?: string }> {
    return this.http.post<{ ok: boolean; message?: string }>(
      `${this.apiUrl}/resend-verification`,
      { correo }
    );
  }

  logout(): void {
    this.tokenSignal.set(null);
    this.userSignal.set(null);
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  }

  private persistSession(res: AuthResponse): void {
    this.tokenSignal.set(res.token);
    this.userSignal.set(res.user);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(TOKEN_KEY, res.token);
      localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    }
  }

  private loadToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  }

  private loadUser(): AuthUser | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  }
}
