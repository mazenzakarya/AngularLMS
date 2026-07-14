import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth-service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterModule],
    templateUrl: './register.html',
    styleUrls: ['./register.css']
})
export class Register {
    form: any;
    constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
        this.form = this.fb.group({
            name: ['', [Validators.required]],
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required]],
            image: [null as File | null]
        });
    }
    loading = false;
    error: string | null = null;


    onFileChange(ev: Event) {
        const input = ev.target as HTMLInputElement;
        const file = input.files && input.files[0] ? input.files[0] : null;
        this.form.patchValue({ image: file });
    }

    submit() {
        if (this.form.invalid) return;
        this.loading = true;
        this.error = null;
        const val = this.form.value as any;
        this.auth.register({ name: val.name, email: val.email, password: val.password, image: val.image }).subscribe({
            next: () => {
                this.loading = false;
                this.router.navigate(['/login']);
            },
            error: (err) => {
                this.loading = false;
                this.error = err?.error?.message || 'Register failed';
            }
        });
    }
}
