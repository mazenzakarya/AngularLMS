import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { UserService } from '../../services/user-service';

@Component({
    selector: 'app-user-edit',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './user-edit.html',
    styleUrls: ['./user-edit.css']
})
export class UserEdit implements OnInit {
    form: any;
    loading = false;
    error: string | null = null;
    userId: string | null = null;
    private routeSub?: Subscription;

    constructor(private fb: FormBuilder, private route: ActivatedRoute, private userService: UserService, private router: Router) {
        this.form = this.fb.group({
            name: ['', [Validators.required, Validators.minLength(5)]],
            email: ['', [Validators.required, Validators.email]],
            password: ['', []],
            profileImage: ['']
        });
    }

    ngOnInit() {
        this.routeSub = this.route.paramMap.subscribe(params => {
            const id = params.get('id');
            if (id) {
                this.userId = id;
                this.loading = true;
                this.userService.getUserById(id).subscribe({
                    next: u => {
                        this.form.patchValue({ name: u.name, email: u.email, profileImage: u.profileImage || '' });
                        this.loading = false;
                    },
                    error: () => {
                        this.loading = false;
                        this.error = 'Failed to load user';
                    }
                });
            }
        });
    }

    ngOnDestroy() {
        this.routeSub?.unsubscribe();
    }

    submit() {
        if (this.form.invalid) return;
        const val = this.form.value as any;
        const dto: any = { name: val.name, email: val.email, profileImage: val.profileImage };
        if (val.password) {
            if (val.password.length < 8) { this.error = 'Password must be at least 8 characters'; return; }
            dto.password = val.password;
        }
        if (!this.userId) return;
        this.loading = true;
        this.userService.updateUser(this.userId, dto).subscribe({ next: () => { this.loading = false; this.router.navigate(['/users', this.userId]); }, error: (e) => { this.loading = false; this.error = 'Update failed'; } });
    }

    cancel() {
        if (this.userId) this.router.navigate(['/users', this.userId]);
        else this.router.navigate(['/']);
    }
}
