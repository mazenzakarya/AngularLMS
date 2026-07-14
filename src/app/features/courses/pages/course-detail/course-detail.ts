import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CoursesService } from '../../services/courses-service';
import { LessonService } from '../../../lessons/services/lesson-service';
import { EnrollmentService } from '../../../enrollment/services/enrollment-service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-course-detail',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './course-detail.html',
    styleUrls: ['./course-detail.css']
})
export class CourseDetail implements OnInit {
    course: any = null;
    lessons: any[] = [];
    loading = false;
    private routeSub?: Subscription;

    constructor(
        private route: ActivatedRoute,
        private courseService: CoursesService,
        private lessonService: LessonService,
        private enrollment: EnrollmentService,
        private cdr: ChangeDetectorRef,
    ) { }

    ngOnInit() {
        this.routeSub = this.route.paramMap.subscribe(params => {
            const id = params.get('id');
            if (id) {
                this.load(id);
            }
        });
    }

    ngOnDestroy() {
        this.routeSub?.unsubscribe();
    }

    load(id: string) {
        this.loading = true;
        this.course = null;
        this.lessons = [];

        this.courseService.getCourseById(id).subscribe({
            next: c => {
                console.log('CourseDetail loaded course', c);
                this.course = c;
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('CourseDetail failed to load course', err);
                this.loading = false;
                this.cdr.detectChanges();
            }
        });

        this.lessonService.getLessonsByCourse(id).subscribe({
            next: l => {
                console.log('CourseDetail loaded lessons', l);
                this.lessons = l;
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('CourseDetail failed to load lessons', err);
                this.cdr.detectChanges();
            }
        });
    }

    enroll() {
        if (!this.course) return;
        this.enrollment.enroll(this.course._id).subscribe({ next: () => alert('Enrolled'), error: () => alert('Enroll failed') });
    }
}
