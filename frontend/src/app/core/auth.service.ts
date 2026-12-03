import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { AuthResponse, UserSummary } from '../models/museum.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokenKey = 'humanity2046_token';
  private readonly userKey = 'humanity2046_user';

  private readonly _user = signal<UserSummary | null>(this.loadStoredUser());
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => this._user() !== null);
  readonly isAdmin = computed(() => this._user()?.role === 'ADMIN');

  register(email: string, password: string, displayName: string) {
    return this.http
      .post<AuthResponse>('/api/auth/register', { email, password, displayName })
      .pipe(tap((res) => this.persistAuth(res)));
  }

  login(email: string, password: string) {
    return this.http
      .post<AuthResponse>('/api/auth/login', { email, password })
      .pipe(tap((res) => this.persistAuth(res)));
  }

  refreshMe() {
    if (!localStorage.getItem(this.tokenKey)) return;
    this.http.get<UserSummary>('/api/auth/me').subscribe({
      next: (u) => {
        this._user.set(u);
        localStorage.setItem(this.userKey, JSON.stringify(u));
      },
      error: () => this.logout()
    });
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this._user.set(null);
  }

  private persistAuth(res: AuthResponse) {
    localStorage.setItem(this.tokenKey, res.token);
    localStorage.setItem(this.userKey, JSON.stringify(res.user));
    this._user.set(res.user);
  }

  private loadStoredUser(): UserSummary | null {
    try {
      const raw = localStorage.getItem(this.userKey);
      return raw ? (JSON.parse(raw) as UserSummary) : null;
    } catch {
      return null;
    }
  }
}
