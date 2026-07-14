import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { LessonService, Lesson } from '../../../lessons/services/lesson-service';
import { LessonChatService, LessonChatMessage } from '../../../lessons/services/lesson-chat.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-lesson-detail',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule],
    templateUrl: './lesson-detail.html',
    styleUrls: ['./lesson-detail.css']
})
export class LessonDetail implements OnInit, OnDestroy {
    lesson: Lesson | null = null;
    loading = false;
    errorMessage = '';

    messages: LessonChatMessage[] = [];
    messageText = '';
    chatStatus = 'Disconnected';
    historyLoading = false;
    private routeSub?: Subscription;
    private chatSub?: Subscription;

    constructor(
        private route: ActivatedRoute,
        private lessonService: LessonService,
        private lessonChat: LessonChatService,
        private cdr: ChangeDetectorRef,
    ) { }

    ngOnInit() {
        this.routeSub = this.route.paramMap.subscribe(params => {
            const id = params.get('id');
            if (id) {
                this.loadLesson(id);
            }
        });
    }

    ngOnDestroy() {
        this.routeSub?.unsubscribe();
        this.chatSub?.unsubscribe();
        if (this.lesson?._id) {
            this.lessonChat.leaveLesson(this.lesson._id);
        }
        this.lessonChat.cleanup();
    }

    loadLesson(id: string) {
        this.loading = true;
        this.errorMessage = '';
        this.lesson = null;
        this.messages = [];
        this.messageText = '';
        this.chatStatus = 'Connecting...';

        this.lessonService.getLessonById(id).subscribe({
            next: lesson => {
                this.lesson = lesson;
                this.loading = false;
                this.cdr.detectChanges();
                this.startChatForLesson(lesson._id);
            },
            error: err => {
                console.error('LessonDetail load failed', err);
                this.errorMessage = err?.message || 'Lesson not found.';
                this.loading = false;
                this.chatStatus = 'Disconnected';
                this.cdr.detectChanges();
            }
        });
    }

    private async startChatForLesson(lessonId: string) {
        this.chatStatus = 'Connecting to chat...';
        this.historyLoading = true;
        this.chatSub = this.lessonChat.onMessages().subscribe(messages => {
            this.messages = messages;
            this.chatStatus = this.lessonChat.currentLesson ? 'Joined lesson chat' : 'Connected';
            this.cdr.detectChanges();
        });

        try {
            await this.lessonChat.joinLesson(lessonId);
            this.chatStatus = 'Joined lesson chat';
            await this.loadChatHistory(lessonId);
        } catch (error) {
            console.error('LessonDetail chat join failed', error);
            this.chatStatus = 'Chat join failed';
            this.addSystemMessage('Unable to join lesson chat.');
        } finally {
            this.historyLoading = false;
            this.cdr.detectChanges();
        }
    }

    private async loadChatHistory(lessonId: string) {
        this.historyLoading = true;
        try {
            await this.lessonChat.loadHistory(lessonId);
        } catch (error) {
            console.error('LessonDetail load history failed', error);
            this.addSystemMessage('Unable to load chat history.');
        } finally {
            this.historyLoading = false;
            this.cdr.detectChanges();
        }
    }

    sendLessonMessage() {
        if (!this.lesson) {
            return;
        }

        const trimmed = this.messageText.trim();
        if (!trimmed) {
            return;
        }

        this.lessonChat.sendMessage(this.lesson._id, trimmed);
        this.messageText = '';
    }

    private addSystemMessage(message: string) {
        this.messages = [...this.messages, { message, system: true }];
        this.cdr.detectChanges();
    }
}