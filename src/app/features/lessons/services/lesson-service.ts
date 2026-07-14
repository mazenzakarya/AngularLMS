import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';

export interface Lesson {
    _id: string;
    title: string;
    content: string;
    courseId: string;
}

interface ApiResponse<T> {
    statusCode: number;
    message: string;
    data: T;
}

export interface CreateLessonDto {
    title: string;
    content: string;
    courseId: string;
}

@Injectable({ providedIn: 'root' })
export class LessonService {
    constructor(private http: HttpClient) { }

    getLessons(): Observable<Lesson[]> {
        return this.http.get<ApiResponse<Lesson[]> | Lesson[]>(`${environment.apiUrl}lesson`).pipe(
            map(res => this.unwrap(res))
        );
    }

    getLessonsByCourse(courseId: string): Observable<Lesson[]> {
        return this.http.get<ApiResponse<Lesson[]> | Lesson[]>(`${environment.apiUrl}lesson/course/${courseId}`).pipe(
            map(res => this.unwrap(res))
        );
    }

    getLessonById(id: string): Observable<Lesson> {
        return this.http.get<ApiResponse<Lesson> | Lesson>(`${environment.apiUrl}lesson/${id}`).pipe(
            map(res => this.unwrap(res))
        );
    }

    createLesson(dto: CreateLessonDto): Observable<Lesson> {
        return this.http.post<ApiResponse<Lesson> | Lesson>(`${environment.apiUrl}lesson`, dto).pipe(
            map(res => this.unwrap(res))
        );
    }

    updateLesson(id: string, dto: Partial<CreateLessonDto>): Observable<Lesson> {
        return this.http.patch<ApiResponse<Lesson> | Lesson>(`${environment.apiUrl}lesson/${id}`, dto).pipe(
            map(res => this.unwrap(res))
        );
    }

    deleteLesson(id: string): Observable<void> {
        return this.http.delete<ApiResponse<void> | void>(`${environment.apiUrl}lesson/${id}`).pipe(
            map(res => this.unwrap(res))
        );
    }

    private unwrap<T>(res: ApiResponse<T> | T): T {
        return (res && typeof res === 'object' && 'data' in res && res.data !== undefined) ? (res as ApiResponse<T>).data : (res as T);
    }
}
