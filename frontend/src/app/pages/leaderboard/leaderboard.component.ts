import { Component, ElementRef, OnInit, ViewChild, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observable, finalize } from 'rxjs';

import { ClassApiService, ClassLeaderboardEntry, ClassMemberLeaderboardEntry, LeaderboardResponse } from '../../classes/class-api.service';
import { ClassChatComponent } from '../../classes/class-chat.component';

@Component({
  selector: 'app-leaderboard',
  standalone: true,
  imports: [ClassChatComponent, RouterLink],
  template: `
    <main class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <a routerLink="/dashboard" class="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#0A6B6B] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">← Back to dashboard</a>
      <header class="mt-6">
        <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#0A6B6B]">Learn together</p>
        <h1 class="font-display mt-2 text-3xl font-extrabold tracking-[-0.04em] text-[#0B3B3B] sm:text-4xl">Class Leaderboard</h1>
        <p class="mt-3 max-w-2xl text-sm leading-6 text-[#4B5B5B]">See every class ranked by points, then check your class members’ standings and chat below.</p>
      </header>

      @if (leaveMessage()) { <p class="mt-5 rounded-xl border border-[#B8D7D0] bg-[#E8F2F0] px-4 py-3 text-sm font-semibold text-[#084F4F]" role="status">{{ leaveMessage() }}</p> }

      @if (loading()) {
        <div class="mt-8 rounded-2xl border border-[#E1E7E3] bg-white p-8 text-center text-sm text-[#4B5B5B]" role="status" aria-live="polite">Loading class standings…</div>
      } @else if (error()) {
        <section class="mt-8 rounded-2xl border border-[#F0C8C3] bg-white p-6" aria-labelledby="leaderboard-error-title">
          <h2 id="leaderboard-error-title" class="font-bold text-[#7A1810]">Standings are unavailable</h2>
          <p class="mt-2 text-sm text-[#4B5B5B]">{{ error() }}</p>
          <button type="button" (click)="load()" class="mt-4 min-h-11 rounded-lg bg-[#0A6B6B] px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button>
        </section>
      } @else if (entries().length === 0) {
        <section class="mt-8 rounded-2xl border border-dashed border-[#C9D8D1] bg-white p-8 text-center">
          <span aria-hidden="true" class="text-4xl">🏫</span>
          <h2 class="font-display mt-3 text-xl font-extrabold text-[#0B3B3B]">The leaderboard is ready for its first class</h2>
          <p class="mt-2 text-sm text-[#4B5B5B]">Create a class or invite your classmates to get started.</p>
          <a routerLink="/dashboard" class="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#0A6B6B] px-5 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Go to My Class</a>
        </section>
      } @else {
        <section aria-labelledby="standings-heading" class="mt-8 overflow-hidden rounded-2xl border border-[#E1E7E3] bg-white shadow-sm">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8ECE9] px-5 py-4 sm:px-6">
            <div><h2 id="standings-heading" class="font-display text-lg font-extrabold text-[#0B3B3B]">Class standings</h2><p class="mt-1 text-xs text-[#667575]">Classes ranked by total student points</p></div>
            <span class="rounded-full bg-[#E8F2F0] px-3 py-1.5 text-xs font-bold text-[#075B5B]">{{ entries().length }} class{{ entries().length === 1 ? '' : 'es' }}</span>
          </div>
          <ol class="divide-y divide-[#EEF1EF]">
            @for (entry of entries(); track entry.id) {
              <li class="flex min-h-[4.5rem] items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6" [class.bg-[#FFF8E3]]="entry.rank === 1" [class.bg-[#F2F8F5]]="entry.currentClass && entry.rank !== 1" [attr.aria-current]="entry.currentClass ? 'true' : null">
                <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-extrabold" [class.bg-[#F1D276]]="entry.rank === 1" [class.text-[#604700]]="entry.rank === 1" [class.bg-[#F1F6F3]]="entry.rank !== 1" [class.text-[#365553]]="entry.rank !== 1" [attr.aria-label]="'Rank ' + entry.rank">@if (entry.rank === 1) { 🏆 } @else { {{ entry.rank }} }</span>
                <div class="min-w-0 flex-1">
                  <p class="truncate font-bold text-[#12302F]">{{ entry.name }} @if (entry.rank === 1) { <span class="ml-1 rounded-full bg-[#F1D276] px-2 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#604700]">Top class</span> } @if (entry.currentClass) { <span class="ml-1 rounded-full bg-white px-2 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#17633D]">Your class</span> }</p>
                  <p class="mt-1 text-xs text-[#667575]">{{ entry.memberCount }} students</p>
                </div>
                <p class="shrink-0 text-right text-base font-extrabold tabular-nums text-[#0B3B3B] sm:text-lg">{{ entry.totalPoints }}<span class="block text-[10px] font-semibold uppercase tracking-wide text-[#667575]">points</span></p>
              </li>
            }
          </ol>
        </section>

        @if (myClass(); as ownClass) {
          <section aria-labelledby="member-standings-heading" class="mt-8 overflow-hidden rounded-2xl border border-[#E1E7E3] bg-white shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8ECE9] px-5 py-4 sm:px-6">
              <div><p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">{{ ownClass.name }}</p><h2 id="member-standings-heading" class="font-display mt-1 text-lg font-extrabold text-[#0B3B3B]">Class members · ranks 1–10</h2><p class="mt-1 text-xs leading-5 text-[#667575]">Students ranked by their points in this class.</p></div>
              <details #classOptions class="relative">
                <summary class="flex min-h-11 cursor-pointer list-none items-center justify-center rounded-lg border border-[#C9D1CF] bg-white px-4 text-sm font-bold text-[#173E3D] hover:bg-[#F6F8F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Class options</summary>
                <div class="absolute right-0 top-full z-20 mt-2 max-h-[70vh] w-[min(24rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-[#E1E7E3] bg-white p-3 shadow-xl">
                  @if (currentUserLeader()) {
                    <h3 class="px-2 text-xs font-extrabold uppercase tracking-wide text-[#53615F]">Assign the leader badge</h3>
                    <ul class="mt-2 divide-y divide-[#EEF1EF]">
                      @for (member of classMembers(); track member.userId) {
                        <li class="flex items-center justify-between gap-3 py-2"><span class="min-w-0 truncate text-sm font-semibold text-[#173E3D]">{{ member.name }}</span>
                          @if (member.leader) { <span class="shrink-0 rounded-full bg-[#FFF3D6] px-2 py-1 text-xs font-bold text-[#71420C]">👑 Leader</span> } @else { <button type="button" (click)="assignLeader(member.userId)" [disabled]="leaderActionBusy()" class="min-h-10 shrink-0 rounded-lg px-3 text-xs font-bold text-[#075B5B] hover:bg-[#E8F2F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:opacity-50">{{ leaderActionBusy() ? 'Working…' : 'Assign badge' }}</button> }
                        </li>
                      }
                    </ul>
                    <div class="mt-3 border-t border-[#E5E7E5] pt-3"><h3 class="px-2 text-xs font-extrabold uppercase tracking-wide text-[#53615F]">Badge requests · {{ pendingLeaderRequests().length }}</h3>
                      @if (pendingLeaderRequests().length) { <ul class="mt-2 divide-y divide-[#EEF1EF]">@for (request of pendingLeaderRequests(); track request.id) { <li class="py-3"><p class="px-2 text-sm font-semibold text-[#173E3D]">{{ request.name }} requested the badge</p><div class="mt-2 flex gap-2 px-2"><button type="button" (click)="reviewLeaderRequest(request.id, true)" [disabled]="leaderActionBusy()" class="min-h-10 flex-1 rounded-lg bg-[#0A6B6B] px-3 text-xs font-bold text-white hover:bg-[#075B5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:opacity-50">Approve & assign</button><button type="button" (click)="reviewLeaderRequest(request.id, false)" [disabled]="leaderActionBusy()" class="min-h-10 rounded-lg border border-[#C9D1CF] px-3 text-xs font-bold text-[#53615F] hover:bg-[#F6F8F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:opacity-50">Decline</button></div></li> }</ul> } @else { <p class="px-2 py-3 text-sm text-[#667575]">No pending requests.</p> }
                    </div>
                  } @else if (currentUserStudent()) { <div class="px-2 py-1"><p class="text-sm font-bold text-[#173E3D]">Want to lead the class?</p>@if (currentUserHasPendingLeaderRequest()) { <p class="mt-2 text-sm text-[#667575]" role="status">Your request is waiting for the current leader.</p> } @else { <button type="button" (click)="requestLeaderBadge()" [disabled]="leaderActionBusy()" class="mt-2 flex min-h-11 w-full items-center justify-center rounded-lg border border-[#0A6B6B] px-3 text-sm font-bold text-[#075B5B] hover:bg-[#E8F2F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:opacity-50">{{ leaderActionBusy() ? 'Sending request…' : 'Request leader badge' }}</button> }</div> }
                  @if (leaderActionMessage()) { <p class="mt-2 rounded-lg bg-[#E8F2F0] px-3 py-2 text-sm font-semibold text-[#075B5B]" role="status">{{ leaderActionMessage() }}</p> }
                  @if (leaderActionError()) { <p class="mt-2 rounded-lg bg-[#FDECEA] px-3 py-2 text-sm font-semibold text-[#7A1810]" role="alert">{{ leaderActionError() }}</p> }
                  <div class="mt-3 border-t border-[#E5E7E5] pt-2"><button type="button" (click)="openLeaveDialog()" class="flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm font-semibold text-[#8A1C13] hover:bg-[#FDECEA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A61B1B]">Leave class@if (currentUserStudent()) { · −10 points }</button></div>
                </div>
              </details>
            </div>
            @if (classMembers().length) {
              <ol class="divide-y divide-[#EEF1EF]">@for (member of classMembers(); track member.userId) { <li class="flex min-h-16 items-center gap-3 px-4 py-3 sm:px-6" [class.bg-[#F2F8F5]]="member.currentUser" [attr.aria-current]="member.currentUser ? 'true' : null"><span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E8F2F0] text-sm font-extrabold text-[#075B5B]">{{ member.rank }}</span><div class="min-w-0 flex-1"><p class="truncate text-sm font-bold text-[#12302F]">{{ member.name }} @if (member.currentUser) { <span class="ml-1 rounded-full bg-white px-2 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#075B5B]">You</span> }</p>@if (member.leader) { <p class="mt-1 text-xs font-semibold text-[#71420C]">👑 Class leader</p> }</div><p class="shrink-0 text-right text-sm font-extrabold tabular-nums text-[#0B3B3B]">{{ member.totalPoints }}<span class="block text-[10px] font-semibold uppercase tracking-wide text-[#667575]">points</span></p></li> }</ol>
            } @else { <p class="p-6 text-sm text-[#667575]">No student members yet.</p> }
          </section>
          <app-class-chat class="mt-8 block" />
        }
      }

      <dialog #leaveDialog aria-labelledby="leave-dialog-title" (close)="clearLeaveError()" class="w-[min(92vw,28rem)] rounded-2xl border border-[#D9E8E2] p-0 shadow-2xl backdrop:bg-[#0B3B3B]/50">
        <div class="p-6">
          <h2 id="leave-dialog-title" class="font-display text-xl font-extrabold text-[#0B3B3B]">Leave this class?</h2>
          <p class="mt-3 text-sm leading-6 text-[#4B5B5B]">@if (currentUserStudent()) { You will lose 10 points. } You will leave the class chat and can join another class later with its code.</p>
          @if (leaveError()) { <p class="mt-3 text-sm font-semibold text-[#A61B1B]" role="alert">{{ leaveError() }}</p> }
          <div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" (click)="closeLeaveDialog()" class="min-h-11 rounded-lg border border-[#C9D1CF] px-4 text-sm font-bold text-[#173E3D] hover:bg-[#F6F8F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Stay in class</button>
            <button type="button" (click)="leaveClass()" [disabled]="leavingClass()" class="min-h-11 rounded-lg bg-[#A61B1B] px-4 text-sm font-bold text-white hover:bg-[#861717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A61B1B] disabled:opacity-60">{{ leavingClass() ? 'Leaving…' : 'Leave class' }}</button>
          </div>
        </div>
      </dialog>
    </main>
  `,
})
export class LeaderboardComponent implements OnInit {
  private readonly api = inject(ClassApiService);
  @ViewChild('leaveDialog') private readonly leaveDialog?: ElementRef<HTMLDialogElement>;
  @ViewChild('classOptions') private readonly classOptions?: ElementRef<HTMLDetailsElement>;
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly entries = signal<ClassLeaderboardEntry[]>([]);
  protected readonly myClass = signal<ClassLeaderboardEntry | null>(null);
  protected readonly classMembers = signal<ClassMemberLeaderboardEntry[]>([]);
  protected readonly leavingClass = signal(false);
  protected readonly leaderActionBusy = signal(false);
  protected readonly leaderActionError = signal('');
  protected readonly leaderActionMessage = signal('');
  protected readonly currentUserLeader = signal(false);
  protected readonly currentUserHasPendingLeaderRequest = signal(false);
  protected readonly pendingLeaderRequests = signal<LeaderboardResponse['pendingLeaderRequests']>([]);
  protected readonly leaveError = signal('');
  protected readonly leaveMessage = signal('');
  protected readonly currentUserStudent = () => this.classMembers().some((member) => member.currentUser);

  ngOnInit(): void { this.load(); }

  protected load(showLoading = true): void {
    if (showLoading) this.loading.set(true);
    this.error.set('');
    this.api.leaderboard().pipe(finalize(() => { if (showLoading) this.loading.set(false); })).subscribe({
      next: (result) => {
        this.entries.set(result.topClasses);
        this.myClass.set(result.myClass);
        this.classMembers.set(result.classMembers ?? []);
        this.currentUserLeader.set(result.currentUserLeader);
        this.currentUserHasPendingLeaderRequest.set(result.currentUserHasPendingLeaderRequest);
        this.pendingLeaderRequests.set(result.pendingLeaderRequests ?? []);
      },
      error: () => this.error.set('Please try again in a moment.'),
    });
  }

  protected requestLeaderBadge(): void {
    this.runLeaderAction(() => this.api.requestLeaderBadge(), 'Your request was sent to the class leader.');
  }

  protected assignLeader(userId: number): void {
    this.runLeaderAction(() => this.api.assignLeader(userId), 'The leader badge was assigned.');
  }

  protected reviewLeaderRequest(requestId: number, approve: boolean): void {
    this.runLeaderAction(
      () => this.api.reviewLeaderBadgeRequest(requestId, approve),
      approve ? 'Request approved. The student is now class leader.' : 'Request declined.',
    );
  }

  private runLeaderAction(action: () => Observable<void>, successMessage: string): void {
    if (this.leaderActionBusy()) return;
    this.leaderActionBusy.set(true);
    this.leaderActionError.set('');
    this.leaderActionMessage.set('');
    action().pipe(finalize(() => this.leaderActionBusy.set(false))).subscribe({
      next: () => {
        this.leaderActionMessage.set(successMessage);
        this.load(false);
      },
      error: (err: { error?: { message?: string } }) => this.leaderActionError.set(err.error?.message ?? 'That leader badge action could not be completed.'),
    });
  }

  protected openLeaveDialog(): void {
    this.leaveError.set('');
    this.classOptions?.nativeElement.removeAttribute('open');
    this.leaveDialog?.nativeElement.showModal();
  }

  protected closeLeaveDialog(): void { this.leaveDialog?.nativeElement.close(); }
  protected clearLeaveError(): void { this.leaveError.set(''); }

  protected leaveClass(): void {
    if (this.leavingClass()) return;
    const wasStudent = this.currentUserStudent();
    this.leavingClass.set(true);
    this.leaveError.set('');
    this.api.leave().pipe(finalize(() => this.leavingClass.set(false))).subscribe({
      next: () => {
        this.closeLeaveDialog();
        this.myClass.set(null);
        this.classMembers.set([]);
        this.leaveMessage.set(wasStudent ? 'You left the class and lost 10 points.' : 'You left the class.');
        this.load();
      },
      error: (err: { error?: { message?: string } }) => this.leaveError.set(err.error?.message ?? 'We could not leave the class. Please try again.'),
    });
  }

}
