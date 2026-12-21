import { DatePipe, DOCUMENT } from '@angular/common';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import { environment } from '../../environments/environment';
import { AuthService } from '../auth/auth.service';
import { ClassApiService, ClassChatMessage } from './class-api.service';

const SENDER_COLORS = [
  '#A51C30', // red
  '#A64700', // orange
  '#735500', // gold
  '#28613D', // green
  '#006D68', // teal
  '#1F5A99', // blue
  '#5B3E9B', // purple
  '#9B376F', // magenta
  '#704214', // brown
  '#475569', // slate
];

@Component({
  selector: 'app-class-chat',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <section aria-labelledby="class-chat-heading" class="rounded-2xl border border-[#E1E7E3] bg-white p-5 shadow-sm sm:p-6">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="class-chat-heading" class="font-display text-lg font-extrabold text-[#0B3B3B]">Class chat</h2>
          <p class="mt-1 text-xs text-[#667575]">Messages appear here as members send them. <span role="status">{{ connectionLabel() }}</span></p>
        </div>
        <button type="button" (click)="loadChat()" [disabled]="chatLoading()" class="min-h-10 rounded-lg px-3 text-sm font-semibold text-[#075B5B] hover:bg-[#E8F2F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:opacity-50">Refresh</button>
      </div>
      <div #messageViewport class="mt-4 h-72 overflow-y-auto overscroll-contain rounded-xl border border-[#E5E7E5] bg-[#FAFCFB] p-3 sm:h-80" role="log" aria-label="Class chat messages" aria-live="polite" aria-relevant="additions text" tabindex="0">
        @if (chatLoading() && !chatMessages().length) {
          <p class="py-12 text-center text-sm text-[#667575]" role="status">Loading chat…</p>
        } @else if (chatError() && !chatMessages().length) {
          <div class="py-8 text-center"><p class="text-sm font-semibold text-[#7A1810]" role="alert">{{ chatError() }}</p><button type="button" (click)="loadChat()" class="mt-3 min-h-10 rounded-lg px-3 text-sm font-bold text-[#075B5B] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button></div>
        } @else if (!chatMessages().length) {
          <p class="py-12 text-center text-sm text-[#667575]">No messages yet. Start the conversation.</p>
        } @else {
          <ol class="space-y-3">
            @for (message of chatMessages(); track message.id) {
              <li class="relative rounded-xl border border-[#E8ECE9] bg-white px-3 py-2.5 shadow-sm sm:px-4">
                @if (editingMessageId() === message.id) {
                  <label class="sr-only" [for]="'edit-chat-message-' + message.id">Edit your message</label>
                  <textarea [id]="'edit-chat-message-' + message.id" [name]="'editChatMessage' + message.id" [(ngModel)]="editDraft" maxlength="500" rows="2" class="min-h-11 w-full resize-y rounded-lg border border-[#C9D1CF] px-3 py-2 text-sm text-[#173E3D] focus:border-[#0A6B6B] focus:outline-none focus:ring-4 focus:ring-[#0A6B6B]/15"></textarea>
                  <div class="mt-2 flex flex-wrap gap-2">
                    <button type="button" (click)="saveMessageEdit(message.id)" [disabled]="!editDraft.trim()" class="min-h-9 rounded-lg bg-[#0A6B6B] px-3 text-xs font-bold text-white hover:bg-[#075B5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:opacity-50">Save edit</button>
                    <button type="button" (click)="cancelMessageEdit()" class="min-h-9 rounded-lg px-3 text-xs font-bold text-[#53615F] hover:bg-[#F2F5F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Cancel</button>
                  </div>
                } @else {
                  <div
                    class="flex items-start justify-between gap-2 rounded-lg"
                    [class.cursor-pointer]="isOwnMessage(message)"
                    [class.focus-visible:outline-2]="isOwnMessage(message)"
                    [class.focus-visible:outline-offset-2]="isOwnMessage(message)"
                    [class.focus-visible:outline-[#0A6B6B]]="isOwnMessage(message)"
                    [attr.role]="isOwnMessage(message) ? 'button' : null"
                    [attr.tabindex]="isOwnMessage(message) ? 0 : null"
                    [attr.aria-label]="isOwnMessage(message) ? 'Your message. Activate to show message options.' : null"
                    [attr.aria-expanded]="isOwnMessage(message) ? activeMessageOptionsId() === message.id : null"
                    [attr.aria-controls]="isOwnMessage(message) ? 'chat-message-options-' + message.id : null"
                    (pointerdown)="startMessagePress(message.id, $event, isOwnMessage(message))"
                    (pointerup)="cancelMessagePress()"
                    (pointerleave)="cancelMessagePress()"
                    (pointercancel)="cancelMessagePress()"
                    (click)="onMessageClick(message.id, $event, isOwnMessage(message))"
                    (keydown)="onMessageKeydown(message.id, $event, isOwnMessage(message))"
                    (contextmenu)="onMessageContextMenu($event, isOwnMessage(message))"
                  >
                    <p class="min-w-0 text-sm leading-6">
                      <span class="font-extrabold" [style.color]="senderColor(message.senderName)">{{ message.senderName }}:</span>
                      <span class="ml-1 whitespace-pre-wrap break-words text-[#173E3D]">{{ message.content }}</span>
                    </p>
                    <time class="shrink-0 pt-1 text-[11px] text-[#667575]" [attr.datetime]="message.createdAt">{{ message.createdAt | date:'short' }}</time>
                  </div>
                }
                @if (auth.currentUser()?.id === message.senderId) {
                  @if (activeMessageOptionsId() === message.id || confirmDeleteMessageId() === message.id) {
                  <div [id]="'chat-message-options-' + message.id" class="mt-2 flex flex-wrap items-center gap-2 rounded-lg bg-[#F5F8F6] px-2 py-1.5" role="group" aria-label="Message options">
                    @if (confirmDeleteMessageId() === message.id) {
                      <span class="text-xs font-semibold text-[#53615F]">Delete this message?</span>
                      <button type="button" (click)="deleteMessage(message.id)" class="min-h-9 rounded-lg bg-[#A12A35] px-3 text-xs font-bold text-white hover:bg-[#7E2029] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A12A35]">Confirm delete</button>
                      <button type="button" (click)="cancelDeleteMessage()" class="min-h-9 rounded-lg px-3 text-xs font-bold text-[#53615F] hover:bg-[#F2F5F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Cancel</button>
                    } @else {
                      <button type="button" (click)="startMessageEdit(message)" class="min-h-9 rounded-lg px-2.5 text-xs font-bold text-[#075B5B] hover:bg-[#E8F2F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Edit</button>
                      <button type="button" (click)="requestMessageDelete(message.id)" class="min-h-9 rounded-lg px-2.5 text-xs font-bold text-[#8C2630] hover:bg-[#FCEBED] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A12A35]">Delete</button>
                    }
                  </div>
                  }
                }
              </li>
            }
          </ol>
        }
      </div>
      @if (chatError() && chatMessages().length) { <p class="mt-2 text-sm font-semibold text-[#A61B1B]" role="status">{{ chatError() }}</p> }
      <form class="mt-3 flex flex-col gap-2 sm:flex-row" (ngSubmit)="sendMessage()">
        <label class="sr-only" for="class-chat-message">Write a class chat message</label>
        <textarea id="class-chat-message" name="chatMessage" [(ngModel)]="chatDraft" (keydown.enter)="sendOnEnter($event)" maxlength="500" rows="2" required placeholder="Write a message…" aria-describedby="class-chat-keyboard-help" class="min-h-11 min-w-0 flex-1 resize-y rounded-lg border border-[#C9D1CF] bg-white px-3 py-2 text-sm text-[#173E3D] placeholder:text-[#667575] focus:border-[#0A6B6B] focus:outline-none focus:ring-4 focus:ring-[#0A6B6B]/15"></textarea>
        <button type="submit" [disabled]="sendingMessage() || !chatDraft.trim()" class="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#0A6B6B] px-5 text-sm font-bold text-white hover:bg-[#075B5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:cursor-wait disabled:opacity-50">{{ sendingMessage() ? 'Sending…' : 'Send' }}</button>
      </form>
      <p id="class-chat-keyboard-help" class="mt-1 text-xs text-[#667575]">Press Enter to send. Press Shift+Enter for a new line.</p>
      <p class="mt-1 text-right text-xs text-[#667575]">{{ chatDraft.length }}/500</p>
    </section>
  `,
})
export class ClassChatComponent implements OnInit, OnDestroy {
  @ViewChild('messageViewport') private messageViewport?: ElementRef<HTMLDivElement>;
  protected readonly auth = inject(AuthService);
  private readonly api = inject(ClassApiService);
  private readonly document = inject(DOCUMENT);
  protected readonly chatMessages = signal<ClassChatMessage[]>([]);
  protected readonly chatLoading = signal(false);
  protected readonly sendingMessage = signal(false);
  protected readonly chatError = signal('');
  protected readonly connectionLabel = signal('Connecting to live chat…');
  protected readonly editingMessageId = signal<number | null>(null);
  protected readonly activeMessageOptionsId = signal<number | null>(null);
  protected readonly confirmDeleteMessageId = signal<number | null>(null);
  protected editDraft = '';
  private readonly senderColors = computed(() => {
    const names = [...new Set(this.chatMessages().map((message) => message.senderName))]
      .sort((first, second) => first.localeCompare(second));
    const used = new Set<number>();
    const colors = new Map<string, string>();

    for (const name of names) {
      let hash = 0;
      for (const character of name) hash = (hash * 31 + character.codePointAt(0)!) >>> 0;
      let colorIndex = hash % SENDER_COLORS.length;
      while (used.has(colorIndex) && used.size < SENDER_COLORS.length) {
        colorIndex = (colorIndex + 1) % SENDER_COLORS.length;
      }
      used.add(colorIndex);
      colors.set(name, SENDER_COLORS[colorIndex]);
    }
    return colors;
  });
  protected chatDraft = '';
  private socket?: WebSocket;
  private reconnectTimer?: ReturnType<typeof setTimeout>;
  private reconnectDelay = 1000;
  private destroyed = false;
  private longPressTimer?: ReturnType<typeof setTimeout>;
  private lastMessagePointerType: string | null = null;
  private scrollFrame?: number;

  ngOnInit(): void {
    this.loadChat();
    this.connect();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.cancelMessagePress();
    if (this.scrollFrame !== undefined) this.document.defaultView?.cancelAnimationFrame(this.scrollFrame);
    this.socket?.close(1000, 'Chat component closed');
  }

  protected loadChat(showLoading = true): void {
    if (showLoading) this.chatLoading.set(true);
    this.chatError.set('');
    this.api.chat().pipe(finalize(() => this.chatLoading.set(false))).subscribe({
      next: (response) => {
        this.chatMessages.set(response.messages);
        this.scrollToBottom();
      },
      error: () => this.chatError.set('Chat could not be loaded. Check your connection and retry.'),
    });
  }

  protected sendMessage(): void {
    const content = this.chatDraft.trim();
    if (!content || this.sendingMessage()) return;
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      this.chatError.set('Chat is reconnecting. Your message is still here; try again when connected.');
      return;
    }
    this.sendingMessage.set(true);
    this.chatError.set('');
    try {
      this.socket.send(JSON.stringify({ content }));
      this.chatDraft = '';
    } catch {
      this.chatError.set('Your message could not be sent. Please try again when chat reconnects.');
    } finally {
      this.sendingMessage.set(false);
    }
  }

  protected sendOnEnter(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;
    if (keyboardEvent.shiftKey || keyboardEvent.isComposing) return;
    event.preventDefault();
    this.sendMessage();
  }

  protected senderColor(senderName: string): string {
    return this.senderColors().get(senderName) ?? SENDER_COLORS[0];
  }

  protected isOwnMessage(message: ClassChatMessage): boolean {
    return this.auth.currentUser()?.id === message.senderId;
  }

  private isNearBottom(): boolean {
    const viewport = this.messageViewport?.nativeElement;
    if (!viewport) return true;
    return viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop <= 80;
  }

  private scrollToBottom(): void {
    const view = this.document.defaultView;
    if (!view) return;
    if (this.scrollFrame !== undefined) view.cancelAnimationFrame(this.scrollFrame);
    this.scrollFrame = view.requestAnimationFrame(() => {
      const viewport = this.messageViewport?.nativeElement;
      if (viewport) viewport.scrollTop = viewport.scrollHeight;
      this.scrollFrame = undefined;
    });
  }

  protected startMessagePress(messageId: number, event: PointerEvent, isOwner: boolean): void {
    this.lastMessagePointerType = event.pointerType;
    if (!isOwner || event.pointerType !== 'touch') return;
    this.cancelMessagePress();
    this.lastMessagePointerType = 'touch';
    this.longPressTimer = setTimeout(() => {
      this.activeMessageOptionsId.set(messageId);
      this.longPressTimer = undefined;
    }, 600);
  }

  protected cancelMessagePress(): void {
    if (this.longPressTimer) clearTimeout(this.longPressTimer);
    this.longPressTimer = undefined;
  }

  protected onMessageClick(messageId: number, event: MouseEvent, isOwner: boolean): void {
    const pointerType = this.lastMessagePointerType;
    this.lastMessagePointerType = null;
    if (!isOwner || pointerType === 'touch' || event.button !== 0) return;
    this.toggleMessageOptions(messageId);
  }

  protected onMessageKeydown(messageId: number, event: KeyboardEvent, isOwner: boolean): void {
    if (!isOwner) return;
    if (event.key === 'Escape') {
      this.activeMessageOptionsId.set(null);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.toggleMessageOptions(messageId);
    }
  }

  protected onMessageContextMenu(event: MouseEvent, isOwner: boolean): void {
    if (isOwner) event.preventDefault();
  }

  private toggleMessageOptions(messageId: number): void {
    this.activeMessageOptionsId.update((activeId) => activeId === messageId ? null : messageId);
    this.confirmDeleteMessageId.set(null);
  }

  protected startMessageEdit(message: ClassChatMessage): void {
    this.editingMessageId.set(message.id);
    this.activeMessageOptionsId.set(null);
    this.confirmDeleteMessageId.set(null);
    this.editDraft = message.content;
    this.chatError.set('');
  }

  protected cancelMessageEdit(): void {
    this.editingMessageId.set(null);
    this.editDraft = '';
  }

  protected saveMessageEdit(messageId: number): void {
    const content = this.editDraft.trim();
    if (!content || content.length > 500) return;
    this.sendChatAction({ type: 'edit', messageId, content });
  }

  protected requestMessageDelete(messageId: number): void {
    this.editingMessageId.set(null);
    this.activeMessageOptionsId.set(null);
    this.editDraft = '';
    this.confirmDeleteMessageId.set(messageId);
  }

  protected cancelDeleteMessage(): void {
    this.confirmDeleteMessageId.set(null);
  }

  protected deleteMessage(messageId: number): void {
    this.sendChatAction({ type: 'delete', messageId });
  }

  private sendChatAction(action: Record<string, string | number>): void {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      this.chatError.set('Chat is disconnected. Reconnect before changing this message.');
      return;
    }
    this.chatError.set('');
    try {
      this.socket.send(JSON.stringify(action));
    } catch {
      this.chatError.set('That message could not be changed. Please try again when chat reconnects.');
    }
  }

  private connect(): void {
    if (this.destroyed) return;
    const view = this.document.defaultView;
    if (!view) {
      this.connectionLabel.set('Live chat is unavailable in this browser.');
      return;
    }

    // In development, connect directly to the backend. The dev-server proxy can
    // serve HTTP successfully while failing to upgrade the WebSocket request.
    // Production stays same-origin and uses the configured reverse proxy.
    const address = new URL('/ws/class-chat', environment.oauthBase || view.location.origin);
    address.protocol = address.protocol === 'https:' ? 'wss:' : 'ws:';
    this.connectionLabel.set('Connecting to live chat…');
    const socket = new WebSocket(address);
    this.socket = socket;
    socket.onopen = () => {
      this.reconnectDelay = 1000;
      this.connectionLabel.set('Live chat connected.');
      this.chatError.set('');
    };
    socket.onmessage = (event: MessageEvent<string>) => this.handleSocketMessage(event.data);
    socket.onerror = () => this.connectionLabel.set('Live chat connection interrupted. Reconnecting…');
    socket.onclose = () => {
      if (this.destroyed) return;
      this.connectionLabel.set('Live chat disconnected. Reconnecting…');
      this.reconnectTimer = setTimeout(() => this.connect(), this.reconnectDelay);
      this.reconnectDelay = Math.min(this.reconnectDelay * 2, 30000);
    };
  }

  private handleSocketMessage(raw: string): void {
    try {
      const event = JSON.parse(raw) as { type?: string; message?: ClassChatMessage | string; messageId?: number };
      if ((event.type === 'message' || event.type === 'updated') && typeof event.message === 'object' && event.message) {
        const message = event.message;
        const followNewMessage = event.type === 'message' && this.isNearBottom();
        let appended = false;
        this.chatMessages.update((messages) => {
          const existingIndex = messages.findIndex((existing) => existing.id === message.id);
          if (existingIndex >= 0) {
            const updated = [...messages];
            updated[existingIndex] = message;
            return updated;
          }
          if (event.type === 'updated') return messages;
          appended = true;
          return [...messages, message].slice(-100);
        });
        if (appended && followNewMessage) this.scrollToBottom();
        if (event.type === 'updated' && this.editingMessageId() === message.id) this.cancelMessageEdit();
      } else if (event.type === 'deleted' && typeof event.messageId === 'number') {
        this.chatMessages.update((messages) => messages.filter((message) => message.id !== event.messageId));
        if (this.editingMessageId() === event.messageId) this.cancelMessageEdit();
        if (this.confirmDeleteMessageId() === event.messageId) this.confirmDeleteMessageId.set(null);
      } else if (event.type === 'error') {
        this.chatError.set(typeof event.message === 'string' ? event.message : 'Your message could not be sent. Please check it and try again.');
      }
    } catch {
      this.chatError.set('A live chat update could not be displayed.');
    }
  }
}
