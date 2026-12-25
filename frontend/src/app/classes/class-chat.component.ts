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
    <section aria-labelledby="class-chat-heading" class="-mx-4 rounded-none border-0 bg-white px-4 py-3 shadow-none sm:mx-0 sm:rounded-2xl sm:border sm:border-[#E1E7E3] sm:p-5 sm:shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="class-chat-heading" class="font-display text-lg font-extrabold text-[#0B3B3B]">Class chat</h2>
          <p class="mt-1 text-xs text-[#667575]">Messages appear here as members send them. <span role="status">{{ connectionLabel() }}</span></p>
        </div>
        <button type="button" (click)="loadChat()" [disabled]="chatLoading()" class="min-h-10 rounded-lg px-3 text-sm font-semibold text-[#075B5B] hover:bg-[#E8F2F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:opacity-50">Refresh</button>
      </div>
      <div #messageViewport class="mt-3 h-72 overflow-y-auto overscroll-contain rounded-2xl border border-[#E3EBE8] bg-[#F5F8F7] p-2 sm:mt-4 sm:h-80 sm:p-3" role="log" aria-label="Class chat messages" aria-live="polite" aria-relevant="additions text" tabindex="0">
        @if (chatLoading() && !chatMessages().length) {
          <p class="py-12 text-center text-sm text-[#667575]" role="status">Loading chat…</p>
        } @else if (chatError() && !chatMessages().length) {
          <div class="py-8 text-center"><p class="text-sm font-semibold text-[#7A1810]" role="alert">{{ chatError() }}</p><button type="button" (click)="loadChat()" class="mt-3 min-h-10 rounded-lg px-3 text-sm font-bold text-[#075B5B] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button></div>
        } @else if (!chatMessages().length) {
          <p class="py-12 text-center text-sm text-[#667575]">No messages yet. Start the conversation.</p>
        } @else {
          <ol class="space-y-2">
            @for (message of chatMessages(); track message.id) {
              <li class="relative w-fit max-w-[90%] rounded-2xl border border-[#E5EAE8] bg-white px-3 py-2 shadow-sm sm:max-w-[82%] sm:px-4 sm:py-2.5" [class.ml-auto]="isOwnMessage(message)" [class.rounded-br-md]="isOwnMessage(message)" [class.border-[#B8D7D0]]="isOwnMessage(message)" [class.bg-[#E6F4F0]]="isOwnMessage(message)">
                @if (editingMessageId() === message.id) {
                  <label class="sr-only" [for]="'edit-chat-message-' + message.id">Edit your message</label>
                  <textarea [id]="'edit-chat-message-' + message.id" [name]="'editChatMessage' + message.id" [(ngModel)]="editDraft" maxlength="500" rows="2" class="min-h-11 w-full resize-y rounded-lg border border-[#C9D1CF] px-3 py-2 text-sm text-[#173E3D] focus:border-[#0A6B6B] focus:outline-none focus:ring-4 focus:ring-[#0A6B6B]/15"></textarea>
                  <div class="mt-2 flex flex-wrap gap-2">
                    <button type="button" (click)="saveMessageEdit(message.id)" [disabled]="!editDraft.trim()" class="min-h-9 rounded-lg bg-[#0A6B6B] px-3 text-xs font-bold text-white hover:bg-[#075B5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:opacity-50">Save edit</button>
                    <button type="button" (click)="cancelMessageEdit()" class="min-h-9 rounded-lg px-3 text-xs font-bold text-[#53615F] hover:bg-[#F2F5F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Cancel</button>
                  </div>
                } @else {
                  <div
                    class="rounded-lg"
                    [class.cursor-pointer]="isOwnMessage(message)"
                    (pointerdown)="startMessagePress(message.id, $event, isOwnMessage(message))"
                    (pointerup)="cancelMessagePress()"
                    (pointerleave)="cancelMessagePress()"
                    (pointercancel)="cancelMessagePress()"
                    (click)="onMessageClick(message.id, $event, isOwnMessage(message))"
                    (contextmenu)="onMessageContextMenu($event, isOwnMessage(message))"
                  >
                    <div class="flex items-center gap-2" [class.justify-end]="isOwnMessage(message)">
                      <span class="truncate text-[11px] font-extrabold" [style.color]="senderColor(message.senderName)">{{ message.senderName }}</span>
                      <time class="shrink-0 text-[10px] text-[#667575]" [attr.datetime]="message.createdAt">{{ message.createdAt | date:'shortTime' }}</time>
                      @if (isOwnMessage(message)) {
                        <button type="button" (click)="openMessageOptionsFromButton(message.id, $event)" [attr.aria-expanded]="activeMessageOptionsId() === message.id || confirmDeleteMessageId() === message.id" [attr.aria-controls]="activeMessageOptionsId() === message.id || confirmDeleteMessageId() === message.id ? 'chat-message-options-' + message.id : null" aria-label="Show message options" title="Show message options" class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-lg font-extrabold leading-none text-[#53615F] hover:bg-[#E8F2F0] hover:text-[#075B5B] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0A6B6B]">⋯</button>
                      }
                    </div>
                    <p class="mt-0.5 whitespace-pre-wrap break-words text-sm leading-5 text-[#173E3D]" [class.text-right]="isOwnMessage(message)">{{ message.content }}</p>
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
          @if (typingUsers().length) {
            <div class="mt-2 flex items-center gap-2 px-1 text-xs font-medium text-[#536361]" role="status" aria-live="polite">
              <span class="inline-flex h-7 items-center gap-1 rounded-full bg-white px-3 shadow-sm" aria-hidden="true">
                <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0A6B6B] motion-reduce:animate-none"></span>
                <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0A6B6B] [animation-delay:120ms] motion-reduce:animate-none"></span>
                <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0A6B6B] [animation-delay:240ms] motion-reduce:animate-none"></span>
              </span>
              <span>{{ typingLabel() }}</span>
            </div>
          }
        }
      </div>
      @if (chatError() && chatMessages().length) { <p class="mt-2 text-sm font-semibold text-[#A61B1B]" role="status">{{ chatError() }}</p> }
      <form class="mt-3 flex items-end gap-2 rounded-2xl border border-[#D7E3DF] bg-white p-2 shadow-sm focus-within:border-[#0A6B6B] focus-within:ring-4 focus-within:ring-[#0A6B6B]/10" (ngSubmit)="sendMessage()">
        <label class="sr-only" for="class-chat-message">Write a class chat message</label>
        <textarea id="class-chat-message" name="chatMessage" [(ngModel)]="chatDraft" (input)="onDraftInput()" (blur)="sendTyping(false)" (keydown.enter)="sendOnEnter($event)" maxlength="500" rows="2" required placeholder="Write a message…" aria-describedby="class-chat-keyboard-help" class="min-h-11 min-w-0 flex-1 resize-y rounded-xl border-0 bg-transparent px-2 py-2 text-sm text-[#173E3D] placeholder:text-[#667575] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0A6B6B]"></textarea>
        <button type="submit" [disabled]="sendingMessage() || !chatDraft.trim()" class="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[#0A6B6B] px-4 text-sm font-bold text-white hover:bg-[#075B5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:cursor-wait disabled:opacity-50">{{ sendingMessage() ? 'Sending…' : 'Send' }}</button>
      </form>
      <div class="mt-1 flex flex-wrap items-center justify-between gap-x-3 text-[11px] leading-5 text-[#667575]">
        <p id="class-chat-keyboard-help">Press Enter to send · Shift+Enter for a new line.</p>
        <p class="tabular-nums">{{ chatDraft.length }}/500</p>
      </div>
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
  protected readonly typingUsers = signal<Array<{ id: number; name: string }>>([]);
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
  private typingStopTimer?: ReturnType<typeof setTimeout>;
  private readonly typingExpiryTimers = new Map<number, ReturnType<typeof setTimeout>>();
  private localTyping = false;

  ngOnInit(): void {
    this.loadChat();
    this.connect();
  }

  ngOnDestroy(): void {
    this.sendTyping(false);
    this.destroyed = true;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.typingStopTimer) clearTimeout(this.typingStopTimer);
    for (const timer of this.typingExpiryTimers.values()) clearTimeout(timer);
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
    this.sendTyping(false);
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

  protected onDraftInput(): void {
    this.sendTyping(Boolean(this.chatDraft.trim()));
    if (this.typingStopTimer) clearTimeout(this.typingStopTimer);
    if (this.chatDraft.trim()) this.typingStopTimer = setTimeout(() => this.sendTyping(false), 1500);
  }

  protected sendTyping(active: boolean): void {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN || this.localTyping === active) return;
    this.localTyping = active;
    try { this.socket.send(JSON.stringify({ type: 'typing', active })); } catch { this.localTyping = false; }
  }

  protected typingLabel(): string {
    const names = this.typingUsers().map((user) => user.name);
    if (names.length === 1) return `${names[0]} is typing…`;
    if (names.length === 2) return `${names[0]} and ${names[1]} are typing…`;
    return `${names[0]} and ${names.length - 1} others are typing…`;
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

  protected openMessageOptionsFromButton(messageId: number, event: MouseEvent): void {
    event.stopPropagation();
    this.toggleMessageOptions(messageId);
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
      this.localTyping = false;
      if (this.destroyed) return;
      this.connectionLabel.set('Live chat disconnected. Reconnecting…');
      this.reconnectTimer = setTimeout(() => this.connect(), this.reconnectDelay);
      this.reconnectDelay = Math.min(this.reconnectDelay * 2, 30000);
    };
  }

  private handleSocketMessage(raw: string): void {
    try {
      const event = JSON.parse(raw) as { type?: string; message?: ClassChatMessage | string; messageId?: number; userId?: number; senderName?: string; active?: boolean };
      if (event.type === 'typing' && typeof event.userId === 'number' && event.userId !== this.auth.currentUser()?.id && typeof event.senderName === 'string' && typeof event.active === 'boolean') {
        this.updateTypingUser(event.userId, event.senderName, event.active);
        return;
      }
      if ((event.type === 'message' || event.type === 'updated') && typeof event.message === 'object' && event.message) {
        const message = event.message;
        if (event.type === 'message') this.updateTypingUser(message.senderId, message.senderName, false);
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

  private updateTypingUser(userId: number, name: string, active: boolean): void {
    const existingTimer = this.typingExpiryTimers.get(userId);
    if (existingTimer) clearTimeout(existingTimer);
    this.typingExpiryTimers.delete(userId);
    if (!active) {
      this.typingUsers.update((users) => users.filter((user) => user.id !== userId));
      return;
    }
    this.typingUsers.update((users) => users.some((user) => user.id === userId) ? users : [...users, { id: userId, name }]);
    this.typingExpiryTimers.set(userId, setTimeout(() => {
      this.typingUsers.update((users) => users.filter((user) => user.id !== userId));
      this.typingExpiryTimers.delete(userId);
    }, 4000));
  }
}
