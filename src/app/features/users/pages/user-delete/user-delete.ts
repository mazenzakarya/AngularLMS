import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService } from '../../services/user-service';

@Component({
    selector: 'app-user-delete',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './user-delete.html',
    styleUrls: ['./user-delete.css']
})
export class UserDelete {
    @Input() userId!: string;
    @Output() deleted = new EventEmitter<void>();
    confirming = false;
    loading = false;

    constructor(private userService: UserService) { }

    confirm() {
        this.confirming = true;
    }

    cancel() {
        this.confirming = false;
    }

    remove() {
        if (!this.userId) return;
        this.loading = true;
        this.userService.deleteUser(this.userId).subscribe({ next: () => { this.loading = false; this.deleted.emit(); }, error: () => { this.loading = false; this.confirming = false; } });
    }
}
