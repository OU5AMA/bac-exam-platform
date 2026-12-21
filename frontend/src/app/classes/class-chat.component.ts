import { DatePipe, DOCUMENT } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import { environment } from '../../environments/environment';
import { ClassApiService, ClassChatMessage } from './class-api.service';

const SENDER_COLORS = [
  '#0A6B6B', '#8F3D00', '#5A3E9A', '#176B38', '#9A284A',
  '#2656A5', '#7A4E00', '#006D77', '#6F3A75', '#315B46',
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
      <div class="mt-4 max-h-[28rem] min-h-48 overflow-y-auto rounded-xl border border-[#E5E7E5] bg-[#FAFCFB] p-3" role="log" aria-label="Class chat messages" aria-live="polite" aria-relevant="additions text">
        @if (chatLoading() && !chatMessages().length) {
          <p class="py-12 text-center text-sm text-[#667575]" role="status">Loading chat…</p>
        } @else if (chatError() && !chatMessages().length) {
          <div class="py-8 text-center"><p class="text-sm font-semibold text-[#7A1810]" role="alert">{{ chatError() }}</p><button type="button" (click)="loadChat()" class="mt-3 min-h-10 rounded-lg px-3 text-sm font-bold text-[#075B5B] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button></div>
        } @else if (!chatMessages().length) {
          <p class="py-12 text-center text-sm text-[#667575]">No messages yet. Start the conversation.</p>
        } @else {
          <ol class="space-y-3">
            @for (message of chatMessages(); track message.id) {
              <li class="rounded-xl border border-[#E8ECE9] bg-white px-3 py-2.5 shadow-sm sm:px-4">
                <div class="flex items-start justify-between gap-2">
                  <p class="min-w-0 text-sm leading-6">
                    <span class="font-extrabold" [style.color]="senderColor(message.senderName)">{{ message.senderName }}:</span>
                    <span class="ml-1 whitespace-pre-wrap break-words text-[#173E3D]">{{ message.content }}</span>
                  </p>
                  <time class="shrink-0 pt-1 text-[11px] text-[#667575]" [attr.datetime]="message.createdAt">{{ message.createdAt | date:'short' }}</time>
                </div>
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
  private readonly api = inject(ClassApiService);
  private readonly document = inject(DOCUMENT);
  protected readonly chatMessages = signal<ClassChatMessage[]>([]);
  protected readonly chatLoading = signal(false);
  protected readonly sendingMessage = signal(false);
  protected readonly chatError = signal('');
  protected readonly connectionLabel = signal('Connecting to live chat…');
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

  ngOnInit(): void {
    this.loadChat();
    this.connect();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.socket?.close(1000, 'Chat component closed');
  }

  protected loadChat(showLoading = true): void {
    if (showLoading) this.chatLoading.set(true);
    this.chatError.set('');
    this.api.chat().pipe(finalize(() => this.chatLoading.set(false))).subscribe({
      next: (response) => this.chatMessages.set(response.messages),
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
      const event = JSON.parse(raw) as { type?: string; message?: ClassChatMessage | string };
      if (event.type === 'message' && typeof event.message === 'object' && event.message) {
        const message = event.message;
        this.chatMessages.update((messages) => {
          if (messages.some((existing) => existing.id === message.id)) return messages;
          return [...messages, message].slice(-100);
        });
      } else if (event.type === 'error') {
        this.chatError.set(typeof event.message === 'string' ? event.message : 'Your message could not be sent. Please check it and try again.');
      }
    } catch {
      this.chatError.set('A live chat update could not be displayed.');
    }
  }
}
