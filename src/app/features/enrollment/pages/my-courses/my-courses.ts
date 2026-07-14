import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EnrollmentService, MyCourseItem } from '../../services/enrollment-service';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'app-my-courses',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './my-courses.html',
    styleUrls: ['./my-courses.css']
})
export class MyCourses implements OnInit {
    courses: MyCourseItem[] = [];
    loading = false;

    constructor(private enrollment: EnrollmentService, private cdr: ChangeDetectorRef) { }

    ngOnInit() {
        this.load();
    }

    load() {
        this.loading = true;
        this.enrollment.getMyCourses().subscribe({
            next: (courses: MyCourseItem[]) => {
                console.log('MyCourses loaded', courses);
                this.courses = courses;
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('MyCourses failed', err);
                this.courses = [];
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    unenroll(id: string) {
        this.enrollment.unenroll(id).subscribe({ next: () => this.load(), error: () => alert('Failed to unenroll') });
    }
}
