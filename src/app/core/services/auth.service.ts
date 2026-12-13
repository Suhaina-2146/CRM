import { HttpClient } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, delay, map, of, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MockDataService } from '../../mock/mock-data.service';
import { CF_CONSTANTS } from '../constants/app.constants';
import { ROLES, UserRole } from '../constants/roles';
import { AuthUser, Customer, User } from '../models';
import { nowIso } from '../utils/date';
import { generatePrefixedId } from '../utils/id';
import { StorageArea, StorageService } from './storage.service';

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

// DEMO ONLY - replace with backend JWT auth
@Service()
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly storage = inject(StorageService);
  private readonly mockData = inject(MockDataService);

  private readonly _currentUser = signal<AuthUser | null>(this.loadStoredUser());
  private readonly _token = signal<string | null>(this.loadStoredToken());

  readonly currentUser = this._currentUser.asReadonly();
  readonly token = this._token.asReadonly();
  readonly isAuthenticated = computed(() => !!this._currentUser() && !!this._token());
  readonly userRole = computed<UserRole | null>(() => this._currentUser()?.role ?? null);
  readonly defaultRoute = computed(() => {
    const role = this.userRole();
    return role ? ROLES[role].defaultRoute : '/auth/login';
  });

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    if (!environment.useMock) {
      return this.http
        .post<AuthResponse>(`${environment.apiBaseUrl}/auth/login`, credentials)
        .pipe(tap((res) => this.persistSession(res, credentials.rememberMe)));
    }

    const email = credentials.email.trim().toLowerCase();
    const users = this.mockData.getCollection('users');
    const matched = users.find(
      (u) => u.email.toLowerCase() === email && u.password === credentials.password,
    );

    if (!matched) {
      return throwError(() => new Error('Invalid email or password. Try one of the demo accounts below.')).pipe(
        delay(300),
      );
    }

    if (!matched.active) {
      return throwError(() => new Error('This account has been deactivated. Contact your administrator.')).pipe(
        delay(250),
      );
    }

    const authUser = this.stripPassword({ ...matched, lastLoginAt: nowIso() });
    const token = this.makeDemoJwt(authUser);
    const response: AuthResponse = { token, user: authUser };

    return of(response).pipe(
      delay(350),
      tap((res) => this.persistSession(res, credentials.rememberMe)),
    );
  }

  // Public registration creates Customer role only, never Admin.
  register(payload: RegisterPayload): Observable<AuthUser> {
    if (!environment.useMock) {
      return this.http.post<AuthUser>(`${environment.apiBaseUrl}/auth/register`, payload);
    }

    const email = payload.email.trim().toLowerCase();
    const users = this.mockData.getCollection('users');
    if (users.some((u) => u.email.toLowerCase() === email)) {
      return throwError(() => new Error('An account with this email already exists.')).pipe(delay(280));
    }

    const customers = this.mockData.getCollection('customers');
    const ts = nowIso();
    const customerId = generatePrefixedId(
      'CUST',
      customers.map((c) => c.id),
    );
    const userId = generatePrefixedId(
      'USR',
      users.map((u) => u.id),
    );

    const newCustomer: Customer = {
      id: customerId,
      name: payload.name.trim(),
      email,
      phone: payload.phone.trim(),
      company: 'Self-Registered',
      industry: 'Technology',
      region: 'Global',
      status: 'Active',
      annualRevenue: 0,
      assignedToId: 'EMP-0001',
      assignedToName: 'Aisha Khan',
      tags: ['Portal Sign-Up'],
      createdAt: ts,
      updatedAt: ts,
    };

    const newUser: User = {
      id: userId,
      name: payload.name.trim(),
      email,
      password: payload.password,
      role: 'customer',
      phone: payload.phone.trim(),
      avatarColor: '#10B981',
      department: 'Client Portal',
      designation: 'Customer',
      customerId,
      active: true,
      createdAt: ts,
      updatedAt: ts,
    };

    this.mockData.setCollection('customers', [newCustomer, ...customers]);
    this.mockData.setCollection('users', [newUser, ...users]);

    return of(this.stripPassword(newUser)).pipe(delay(380));
  }

  forgotPassword(email: string): Observable<{ sent: boolean }> {
    if (!environment.useMock) {
      return this.http.post<{ sent: boolean }>(`${environment.apiBaseUrl}/auth/forgot-password`, {
        email,
      });
    }
    return of({ sent: true }).pipe(delay(350));
  }

  resetPassword(newPassword: string): Observable<{ updated: boolean }> {
    if (!environment.useMock) {
      return this.http.post<{ updated: boolean }>(`${environment.apiBaseUrl}/auth/reset-password`, {
        newPassword,
      });
    }
    return of({ updated: true }).pipe(delay(350));
  }

  switchDemoRole(role: UserRole): Observable<AuthResponse> {
    const emailMap: Record<UserRole, string> = {
      admin: 'admin@connectflow.demo',
      employee: 'employee@connectflow.demo',
      customer: 'customer@connectflow.demo',
    };
    return this.login({ email: emailMap[role], password: 'Demo@1234', rememberMe: true }).pipe(
      map((res) => {
        void this.router.navigateByUrl(ROLES[role].defaultRoute);
        return res;
      }),
    );
  }

  updateCurrentUser(patch: Partial<AuthUser>): void {
    const current = this._currentUser();
    if (!current) return;
    const next = { ...current, ...patch, updatedAt: nowIso() };
    this._currentUser.set(next);

    const area: StorageArea = this.storage.has(CF_CONSTANTS.AUTH_USER_KEY, 'local') ? 'local' : 'session';
    this.storage.set(CF_CONSTANTS.AUTH_USER_KEY, next, area);

    const users = this.mockData.getCollection('users');
    const updatedUsers = users.map((u) => (u.id === current.id ? { ...u, ...patch } : u));
    this.mockData.setCollection('users', updatedUsers);
  }

  logout(redirect = true): void {
    this._currentUser.set(null);
    this._token.set(null);
    this.storage.remove(CF_CONSTANTS.AUTH_USER_KEY, 'local');
    this.storage.remove(CF_CONSTANTS.AUTH_TOKEN_KEY, 'local');
    this.storage.remove(CF_CONSTANTS.AUTH_USER_KEY, 'session');
    this.storage.remove(CF_CONSTANTS.AUTH_TOKEN_KEY, 'session');
    if (redirect) {
      void this.router.navigateByUrl('/auth/login');
    }
  }

  private persistSession(res: AuthResponse, rememberMe: boolean): void {
    const area: StorageArea = rememberMe ? 'local' : 'session';
    const other: StorageArea = rememberMe ? 'session' : 'local';
    this.storage.remove(CF_CONSTANTS.AUTH_USER_KEY, other);
    this.storage.remove(CF_CONSTANTS.AUTH_TOKEN_KEY, other);
    this.storage.set(CF_CONSTANTS.AUTH_USER_KEY, res.user, area);
    this.storage.set(CF_CONSTANTS.AUTH_TOKEN_KEY, res.token, area);
    this._currentUser.set(res.user);
    this._token.set(res.token);
  }

  private loadStoredUser(): AuthUser | null {
    return (
      this.storage.get<AuthUser>(CF_CONSTANTS.AUTH_USER_KEY, 'local') ??
      this.storage.get<AuthUser>(CF_CONSTANTS.AUTH_USER_KEY, 'session')
    );
  }

  private loadStoredToken(): string | null {
    return (
      this.storage.get<string>(CF_CONSTANTS.AUTH_TOKEN_KEY, 'local') ??
      this.storage.get<string>(CF_CONSTANTS.AUTH_TOKEN_KEY, 'session')
    );
  }

  private stripPassword(user: User): AuthUser {
    const { password: _, ...rest } = user;
    return rest;
  }

  private makeDemoJwt(user: AuthUser): string {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(
      JSON.stringify({ sub: user.id, email: user.email, role: user.role, exp: Date.now() + 86400000 }),
    );
    return `${header}.${payload}.demo-signature`;
  }
}
