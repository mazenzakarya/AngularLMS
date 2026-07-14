import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ICreateCourseDto } from '../models/ICreateCourseDto';
import { environment } from '../../../../environments/environment.development';
import { ICourse } from '../models/ICourse';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface CoursePage {
  items: ICourse[];
  total: number;
  page: number;
  limit: number;
}

interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
}


@Injectable({
  providedIn: 'root',
})


export class CoursesService {
  private http = inject(HttpClient);



  public getCourses(): Observable<ICourse[]> {
    return this.http.get<ApiResponse<ICourse[]> | ICourse[]>(`${environment.apiUrl}course`).pipe(
      map(res => this.unwrap(res))
    );
  }

  public getCoursesPaginated(page: number, limit: number): Observable<CoursePage> {
    return this.http.get<ApiResponse<CoursePage>>(`${environment.apiUrl}course/p?page=${page}&limit=${limit}`).pipe(
      map(res => res.data)
    );
  }

  public getCourseById(courseId: string): Observable<ICourse> {
    return this.http.get<ApiResponse<ICourse> | ICourse>(`${environment.apiUrl}course/${courseId}`).pipe(
      map(res => this.unwrap(res))
    );
  }

  public createCourse(course: ICreateCourseDto): Observable<ICourse> {
    return this.http.post<ApiResponse<ICourse> | ICourse>(`${environment.apiUrl}course`, course).pipe(
      map(res => this.unwrap(res))
    );
  }

  public updateCourse(courseId: string, course: ICreateCourseDto): Observable<ICourse> {
    return this.http.put<ApiResponse<ICourse> | ICourse>(`${environment.apiUrl}course/${courseId}`, course).pipe(
      map(res => this.unwrap(res))
    );
  }

  public deleteCourse(courseId: string): Observable<void> {
    return this.http.delete<ApiResponse<void> | void>(`${environment.apiUrl}course/${courseId}`).pipe(
      map(res => this.unwrap(res))
    );
  }

  private unwrap<T>(res: ApiResponse<T> | T): T {
    return (res && typeof res === 'object' && 'data' in res && res.data !== undefined) ? (res as ApiResponse<T>).data : (res as T);
  }
}
