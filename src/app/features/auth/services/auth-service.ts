import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { ApiResponse, LoginResponse, RefreshResponse, RegisterDto, StoredAuth } from '../models/auth.models';
import { Router } from '@angular/router';

const STORAGE_KEY = 'angular_lms_auth_v1';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private authState = new BehaviorSubject<StoredAuth>({ accessToken: null, refreshToken: null });

    constructor(private http: HttpClient, private router: Router) {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            try {
                this.authState.next(JSON.parse(raw));
            } catch { }
        }
    }

    get accessToken(): string | null {
        return this.authState.value.accessToken ?? this.getStoredToken('accessToken');
    }

    get refreshToken(): string | null {
        return this.authState.value.refreshToken ?? this.getStoredToken('refreshToken');
    }

    private getStoredToken(key: 'accessToken' | 'refreshToken'): string | null {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            return null;
        }

        try {
            const parsed = JSON.parse(raw) as Partial<StoredAuth>;
            return parsed[key] ?? null;
        } catch {
            return null;
        }
    }

    setTokens(accessToken: string, refreshToken: string, user?: any) {
        console.debug('AuthService.setTokens', { accessToken, refreshToken, user });
        const next: StoredAuth = { accessToken, refreshToken, user };
        this.authState.next(next);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }

    clear() {
        this.authState.next({ accessToken: null, refreshToken: null });
        localStorage.removeItem(STORAGE_KEY);
    }

    login(email: string, password: string): Observable<LoginResponse> {
        return this.http.post<ApiResponse<LoginResponse>>(`${environment.apiUrl}auth/login`, { email, password }, { headers: { 'Content-Type': 'application/json' } })
            .pipe(
                map(res => res.data),
                tap(data => {
                    const payload = data as Partial<LoginResponse> & Record<string, unknown>;
                    const accessToken = payload['jwt'] ?? payload['accessToken'] ?? payload['token'];
                    const refreshToken = payload['refreshToken'] ?? payload['refreshedToken'] ?? payload['refresh_token'];
                    console.debug('AuthService.login response', data, { accessToken, refreshToken });
                    if (typeof accessToken === 'string' && typeof refreshToken === 'string') {
                        this.setTokens(accessToken, refreshToken);
                    }
                })
            );
    }

    register(dto: RegisterDto): Observable<any> {
        const fd = new FormData();
        fd.append('name', dto.name);
        fd.append('email', dto.email);
        fd.append('password', dto.password);
        if (dto.groupsIds) dto.groupsIds.forEach(id => fd.append('groupsIds[]', id));
        if (dto.image) fd.append('image', dto.image);
        return this.http.post(`${environment.apiUrl}auth/register`, fd);
    }

    refresh(refreshToken: string): Observable<RefreshResponse> {
        return this.http.post<ApiResponse<RefreshResponse>>(`${environment.apiUrl}auth/refresh`, { refreshToken }, { headers: { 'Content-Type': 'application/json' } })
            .pipe(
                map(res => this.unwrapPayload<RefreshResponse>(res)),
                tap(data => {
                    const payload = data as Partial<RefreshResponse> & Record<string, unknown>;
                    const accessToken = payload['jwt'] ?? payload['accessToken'] ?? payload['token'];
                    const refreshedToken = payload['refreshedToken'] ?? payload['refreshToken'] ?? payload['refresh_token'];
                    console.debug('AuthService.refresh response', data, { accessToken, refreshedToken });
                    if (typeof accessToken === 'string' && typeof refreshedToken === 'string') {
                        this.setTokens(accessToken, refreshedToken);
                    }
                })
            );
    }

    logout(): Observable<any> {
        // POST /auth/logout expects Authorization header; interceptor will attach access token
        return this.http.post(`${environment.apiUrl}auth/logout`, {}).pipe(
            tap(() => this.clear()),
            catchError(err => {
                this.clear();
                return throwError(() => err);
            })
        );
    }

    private unwrapPayload<T>(res: ApiResponse<T> | T): T {
        if (res && typeof res === 'object' && 'data' in res && (res as ApiResponse<T>).data !== undefined) {
            return (res as ApiResponse<T>).data;
        }
        return res as T;
    }

}
