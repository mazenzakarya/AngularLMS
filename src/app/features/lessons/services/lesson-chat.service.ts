import { Injectable, OnDestroy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { io, Socket } from 'socket.io-client';
import { BehaviorSubject, Observable, firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../auth/services/auth-service';

export interface LessonChatMessage {
    id?: string;
    userId?: string;
    userName?: string;
    message: string;
    system?: boolean;
    createdAt?: string;
}

interface ChatApiMessage {
    _id?: string;
    id?: string;
    userId?: string;
    username?: string;
    userName?: string;
    message: string;
    createdAt?: string;
}

@Injectable({ providedIn: 'root' })
export class LessonChatService implements OnDestroy {
    private socket: Socket | null = null;
    private messagesSubject = new BehaviorSubject<LessonChatMessage[]>([]);
    private messages: LessonChatMessage[] = [];
    private messageKeys = new Set<string>();
    private isConnected = false;
    private currentLessonId: string | null = null;
    private connectPromise: Promise<void> | null = null;
    private connectResolver: (() => void) | null = null;
    private connectRejecter: ((reason?: any) => void) | null = null;

    constructor(private authService: AuthService, private http: HttpClient) { }

    connect(): Promise<void> {
        if (this.socket && this.isConnected) {
            return Promise.resolve();
        }

        if (this.connectPromise) {
            return this.connectPromise;
        }

        const token = this.authService.accessToken;
        if (!token) {
            this.addSystemMessage('Chat connection failed: no auth token.');
            return Promise.reject(new Error('No auth token'));
        }

        const backendUrl = environment.apiUrl.replace(/\/$/, '');
        this.socket = io(backendUrl, {
            auth: { token },
            transports: ['websocket'],
            autoConnect: true,
        });

        this.connectPromise = new Promise<void>((resolve, reject) => {
            this.connectResolver = resolve;
            this.connectRejecter = reject;
        });

        this.socket.on('connect', () => {
            this.isConnected = true;
            this.addSystemMessage('Connected to lesson chat.');
            this.connectResolver?.();
        });

        this.socket.on('disconnect', () => {
            this.isConnected = false;
            this.addSystemMessage('Disconnected from lesson chat.');
        });

        this.socket.on('receive-message', (payload: ChatApiMessage) => {
            if (!payload?.message) {
                return;
            }

            this.addMessage({
                id: payload._id ?? payload.id,
                userId: payload.userId,
                userName: this.getDisplayName(payload.username ?? payload.userName ?? payload.userId),
                message: payload.message,
                createdAt: payload.createdAt,
            });
        });

        this.socket.on('error', (payload: { message: string }) => {
            this.addSystemMessage(`Chat error: ${payload?.message ?? 'unknown error'}`);
        });

        this.socket.on('connect_error', (error: any) => {
            this.addSystemMessage(`Chat connect failed: ${error?.message || error}`);
            this.connectRejecter?.(error);
        });

        return this.connectPromise;
    }

    async joinLesson(lessonId: string): Promise<void> {
        await this.connect().catch(() => {
            this.addSystemMessage('Chat join failed: unable to connect.');
            return;
        });

        if (!this.socket) {
            return;
        }

        if (this.currentLessonId === lessonId) {
            this.addSystemMessage('Already joined this lesson chat.');
            return;
        }

        if (!this.socket.connected) {
            this.addSystemMessage('Chat join failed: socket is not connected yet.');
            return;
        }

        this.socket.emit('join-lesson', lessonId);
        this.currentLessonId = lessonId;
        this.addSystemMessage('Joined lesson chat.');
    }

    leaveLesson(lessonId: string): void {
        if (!this.socket || this.currentLessonId !== lessonId) {
            this.addSystemMessage('Chat leave failed: not currently joined.');
            return;
        }

        if (this.socket.connected) {
            this.socket.emit('leave-lesson', lessonId);
        }

        this.currentLessonId = null;
        this.addSystemMessage('Left lesson chat.');
    }

    sendMessage(lessonId: string, message: string): void {
        if (!this.socket || this.currentLessonId !== lessonId) {
            this.addSystemMessage('Send failed: you must join the chat first.');
            return;
        }

        const trimmed = message?.trim();
        if (!trimmed) {
            return;
        }

        this.socket.emit('send-message', { lessonId, message: trimmed });
    }

    resetMessages(): void {
        this.messages = [];
        this.messageKeys.clear();
        this.messagesSubject.next([]);
    }

    async loadHistory(lessonId: string, before?: string, limit = 30): Promise<LessonChatMessage[]> {
        const backendUrl = environment.apiUrl.replace(/\/$/, '');
        let params = new HttpParams().set('limit', String(limit));

        if (before) {
            params = params.set('before', before);
        }

        const apiUrl = `${backendUrl}/chat/messages/${lessonId}`;
        const rawResponse = await firstValueFrom(this.http.get<any>(apiUrl, { params }));
        const response = Array.isArray(rawResponse)
            ? rawResponse
            : rawResponse?.data ?? rawResponse?.result ?? rawResponse?.messages ?? [];

        const messages = this.normalizeMessages(response);

        if (!before) {
            this.resetMessages();
            this.addMessages(messages, false);
        } else {
            this.addMessages(messages, true);
        }

        return messages;
    }

    onMessages(): Observable<LessonChatMessage[]> {
        return this.messagesSubject.asObservable();
    }

    get currentLesson(): string | null {
        return this.currentLessonId;
    }

    cleanup(): void {
        if (this.socket) {
            this.socket.removeAllListeners();
            this.socket.disconnect();
            this.socket = null;
        }
        this.isConnected = false;
        this.currentLessonId = null;
        this.addSystemMessage('Chat connection cleaned up.');
    }

    ngOnDestroy(): void {
        this.cleanup();
    }

    private normalizeMessages(messages: ChatApiMessage[]): LessonChatMessage[] {
        return (messages || [])
            .map(msg => ({
                id: msg._id ?? msg.id,
                userId: msg.userId,
                userName: this.getDisplayName(msg.username ?? msg.userName ?? msg.userId),
                message: msg.message,
                createdAt: msg.createdAt,
            }))
            .sort((a, b) => {
                if (a.createdAt && b.createdAt) {
                    return a.createdAt.localeCompare(b.createdAt);
                }
                return 0;
            });
    }

    private getDisplayName(rawName?: any): string {
        if (!rawName) {
            return 'Anonymous';
        }

        if (typeof rawName === 'string') {
            return rawName;
        }

        if (typeof rawName === 'object') {
            return rawName.name || rawName.username || rawName.userName || rawName.toString() || 'Anonymous';
        }

        return String(rawName);
    }

    private addMessage(message: LessonChatMessage): void {
        if (this.hasMessage(message)) {
            return;
        }

        this.storeMessage(message, false);
    }

    private addMessages(messages: LessonChatMessage[], prepend = false): void {
        const newMessages = messages.filter(message => !this.hasMessage(message));
        if (!newMessages.length) {
            return;
        }

        if (prepend) {
            this.messages = [...newMessages, ...this.messages];
        } else {
            this.messages = [...this.messages, ...newMessages];
        }

        newMessages.forEach(message => this.messageKeys.add(this.makeMessageKey(message)));
        this.messagesSubject.next(this.messages);
    }

    private storeMessage(message: LessonChatMessage, prepend = false): void {
        if (prepend) {
            this.messages = [message, ...this.messages];
        } else {
            this.messages = [...this.messages, message];
        }

        this.messageKeys.add(this.makeMessageKey(message));
        this.messagesSubject.next(this.messages);
    }

    private hasMessage(message: LessonChatMessage): boolean {
        return this.messageKeys.has(this.makeMessageKey(message));
    }

    private makeMessageKey(message: LessonChatMessage): string {
        if (message.id) {
            return message.id;
        }

        return `${message.userId ?? message.userName ?? ''}:${message.message}:${message.createdAt ?? ''}`;
    }

    private addSystemMessage(message: string): void {
        this.addMessage({ message, system: true });
    }
}
