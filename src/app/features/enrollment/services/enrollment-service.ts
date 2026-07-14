import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';

export interface EnrollmentCourse {
    _id: string;
    courseId: string;
    userId: string;
}

export interface MyCourseItem {
    _id: string;
    courseId: any;
    course: any;
    userId: string;
}

interface ApiResponse<T> {
    statusCode: number;
    message: string;
    data: T;
}

@Injectable({ providedIn: 'root' })
export class EnrollmentService {
    constructor(private http: HttpClient) { }

    enroll(courseId: string): Observable<any> {
        return this.http.post<ApiResponse<any> | any>(`${environment.apiUrl}enrollment/courses/${courseId}/enroll`, {}).pipe(
            map(res => this.unwrap(res))
        );
    }

    getMyCourses(): Observable<MyCourseItem[]> {
        return this.http.get<ApiResponse<any[]> | any[]>(`${environment.apiUrl}enrollment/courses/my`).pipe(
            map(res => {
                const payload = this.unwrap(res);
                console.log('EnrollmentService.getMyCourses payload', payload);
                return this.normalizeMyCourses(Array.isArray(payload) ? payload : []);
            })
        );
    }

    unenroll(enrollmentId: string): Observable<void> {
        return this.http.delete<ApiResponse<void> | void>(`${environment.apiUrl}enrollment/${enrollmentId}`).pipe(
            map(res => this.unwrap(res))
        );
    }

    getEnrolledLessons(): Observable<any> {
        return this.http.get<ApiResponse<any> | any>(`${environment.apiUrl}enrollment/courses/lessons`).pipe(
            map(res => this.unwrap(res))
        );
    }

    private normalizeMyCourses(items: any[]): MyCourseItem[] {
        return items.map(item => ({
            ...item,
            course: item.courseId ?? item.course ?? null,
        }));
    }

    private unwrap<T>(res: ApiResponse<T> | T): T {
        return (res && typeof res === 'object' && 'data' in res && res.data !== undefined) ? (res as ApiResponse<T>).data : (res as T);
    }
}
