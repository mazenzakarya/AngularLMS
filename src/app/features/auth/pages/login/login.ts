import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth-service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    templateUrl: './login.html',
    styleUrls: ['./login.css']
})
export class Login {
    form: any;

    loading = false;
    error: string | null = null;

    constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
        this.form = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required]]
        });
    }

    submit() {
        if (this.form.invalid) return;
        this.loading = true;
        this.error = null;
        const { email, password } = this.form.value as any;
        this.auth.login(email, password).subscribe({
            next: () => {
                this.loading = false;
                this.router.navigate(['/my-courses']);
            },
            error: (err) => {
                this.loading = false;
                this.error = err?.error?.message || 'Login failed';
            }
        });
    }
}
