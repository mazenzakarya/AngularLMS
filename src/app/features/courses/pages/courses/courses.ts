import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ICourse } from '../../models/ICourse';
import { ICreateCourseDto } from '../../models/ICreateCourseDto';
import { CoursesService } from '../../services/courses-service';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe],
  templateUrl: './courses.html',
  styleUrls: ['./courses.css'],
})

export class Courses implements OnInit {
  courses: ICourse[] = [];
  newCourse: ICreateCourseDto = {
    title: '',
    description: '',
    price: 0,
  };
  isSubmitting = false;
  errorMessage = '';
  loading = false;

  constructor(
    private coursesService: CoursesService
  ) { }

  ngOnInit() {
    this.loadCourses();
  }

  loadCourses(): void {
    this.loading = true;
    this.coursesService.getCourses().subscribe({
      next: (courses: ICourse[]) => {
        this.courses = courses;
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load courses', error);
        this.courses = [];
        this.loading = false;
      }
    });
  }

  addCourse(): void {
    this.errorMessage = '';
    if (!this.newCourse.title || !this.newCourse.description) {
      this.errorMessage = 'Title and description are required.';
      return;
    }

    this.isSubmitting = true;
    const payload: ICreateCourseDto = {
      title: this.newCourse.title,
      description: this.newCourse.description,
      price: Number(this.newCourse.price) || 0,
    };

    this.coursesService.createCourse(payload).subscribe({
      next: (course: ICourse) => {
        this.courses = [...this.courses, course];
        this.newCourse = { title: '', description: '', price: 0 };
        this.isSubmitting = false;
        this.loadCourses();
      },
      error: (error) => {
        console.error('Failed to create course', error);
        this.errorMessage = 'Unable to add course. Please try again.';
        this.isSubmitting = false;
      }
    });
  }
}
