import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { UserService } from '../../services/user-service';
import { AuthService } from '../../../auth/services/auth-service';
import { UserDelete } from '../user-delete/user-delete';

@Component({
    selector: 'app-user-profile',
    standalone: true,
    imports: [CommonModule, RouterModule, UserDelete],
    templateUrl: './user-profile.html',
    styleUrls: ['./user-profile.css']
})
export class UserProfile implements OnInit {
    user: any = null;
    loading = false;
    error: string | null = null;
    private routeSub?: Subscription;

    constructor(private route: ActivatedRoute, private userService: UserService, private router: Router, private auth: AuthService) { }

    ngOnInit() {
        this.routeSub = this.route.paramMap.subscribe(params => {
            const id = params.get('id');
            if (id) this.load(id);
        });
    }

    ngOnDestroy() {
        this.routeSub?.unsubscribe();
    }

    load(id: string) {
        this.loading = true;
        this.user = null;
        this.error = null;
        this.userService.getUserById(id).subscribe({
            next: (u) => { this.user = u; this.loading = false; },
            error: (err) => {
                this.loading = false;
                if (err?.status === 401) {
                    this.auth.clear();
                    this.router.navigate(['/login']);
                    return;
                }
                this.error = 'Failed to load user';
            }
        });
    }

    edit() {
        if (!this.user) return;
        this.router.navigate([`/users/${this.user.id}/edit`]);
    }

    onDeleted() {
        // navigate away after delete
        this.router.navigate(['/']);
    }
}
