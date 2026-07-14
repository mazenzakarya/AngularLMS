import { Routes } from '@angular/router';
import { Courses } from './features/courses/pages/courses/courses';
import { Login } from './features/auth/pages/login/login';
import { Register } from './features/auth/pages/register/register';
import { UserProfile } from './features/users/pages/user-profile/user-profile';
import { UserEdit } from './features/users/pages/user-edit/user-edit';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'courses',
        pathMatch: 'full',
    },
    {
        path: 'courses',
        component: Courses,
    },
    {
        path: 'courses/:id',
        loadComponent: () => import('./features/courses/pages/course-detail/course-detail').then(m => m.CourseDetail),
    },
    {
        path: 'lessons/:id',
        loadComponent: () => import('./features/lessons/pages/lesson-detail/lesson-detail').then(m => m.LessonDetail),
    },
    {
        path: 'login',
        component: Login,
    },
    {
        path: 'register',
        component: Register,
    },
    {
        path: 'my-courses',
        loadComponent: () => import('./features/enrollment/pages/my-courses/my-courses').then(m => m.MyCourses),
    },
    {
        path: 'users/:id',
        component: UserProfile,
    },
    {
        path: 'users/:id/edit',
        component: UserEdit,
    },
];


