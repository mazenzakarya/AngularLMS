import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { User, UpdateUserDto } from '../models/user.models';

interface ApiResponse<T> {
    statusCode: number;
    message: string;
    data: T;
}

@Injectable({ providedIn: 'root' })
export class UserService {
    constructor(private http: HttpClient) { }

    getUserById(id: string): Observable<User> {
        return this.http.get<ApiResponse<User> | User>(`${environment.apiUrl}users/${id}`).pipe(
            map(res => this.unwrap(res))
        );
    }

    updateUser(id: string, dto: UpdateUserDto): Observable<User> {
        return this.http.patch<ApiResponse<User> | User>(`${environment.apiUrl}users/${id}`, dto, { headers: { 'Content-Type': 'application/json' } }).pipe(
            map(res => this.unwrap(res))
        );
    }

    deleteUser(id: string): Observable<void> {
        return this.http.delete<ApiResponse<void> | void>(`${environment.apiUrl}users/${id}`).pipe(
            map(res => this.unwrap(res))
        );
    }

    private unwrap<T>(res: ApiResponse<T> | T): T {
        return (res && typeof res === 'object' && 'data' in res && res.data !== undefined) ? (res as ApiResponse<T>).data : (res as T);
    }
}
