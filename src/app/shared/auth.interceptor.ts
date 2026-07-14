import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HTTP_INTERCEPTORS } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { catchError, filter, finalize, switchMap, take } from 'rxjs/operators';
import { AuthService } from '../features/auth/services/auth-service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
    private isRefreshing = false;
    private refreshSubject = new BehaviorSubject<string | null>(null);

    constructor(private auth: AuthService) { }

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        const isAuthEndpoint = /\/auth\/(login|register|refresh)/.test(req.url);

        let authReq = req;
        const token = this.auth.accessToken;
        if (token && !isAuthEndpoint) {
            authReq = req.clone({
                setHeaders: {
                    Authorization: `Bearer ${token}`,
                },
            });
        }

        return next.handle(authReq).pipe(
            catchError(err => {
                if (err?.status === 401 && !isAuthEndpoint) {
                    return this.handle401(authReq, next);
                }
                return throwError(() => err);
            })
        );
    }

    private handle401(req: HttpRequest<any>, next: HttpHandler) {
        if (this.isRefreshing) {
            return this.refreshSubject.pipe(
                filter(token => token != null),
                take(1),
                switchMap((t) => {
                    const cloned = req.clone({ setHeaders: { Authorization: `Bearer ${t}` } });
                    return next.handle(cloned);
                })
            );
        }

        this.isRefreshing = true;
        this.refreshSubject.next(null);

        const refreshToken = this.auth.refreshToken;
        if (!refreshToken) {
            this.auth.clear();
            return throwError(() => new Error('No refresh token'));
        }

        return this.auth.refresh(refreshToken).pipe(
            switchMap(res => {
                const newToken = res.jwt ?? res.accessToken ?? res.token;
                if (typeof newToken === 'string') {
                    this.refreshSubject.next(newToken);
                    const cloned = req.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } });
                    return next.handle(cloned);
                }
                this.refreshSubject.next(null);
                return throwError(() => new Error('No access token returned from refresh'));
            }),
            catchError(err => {
                this.auth.clear();
                return throwError(() => err);
            }),
            finalize(() => {
                this.isRefreshing = false;
            })
        );
    }
}

export const authInterceptorProvider = {
    provide: HTTP_INTERCEPTORS,
    useClass: AuthInterceptor,
    multi: true,
};
