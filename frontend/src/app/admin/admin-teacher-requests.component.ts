import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';

interface PendingTeacher {
  id: number;
  email: string;
  createdAt: string;
}

@Component({
  selector: 'app-admin-teacher-requests',
  standalone: true,
  imports: [DatePipe],
  template: `
    <section aria-label="Teacher request queue">
        @if (notice()) { <p class="mt-4 rounded-xl border border-[#A8D6B8] bg-[#EAF5EF] p-4 text-sm font-semibold text-[#176346]" role="status">{{ notice() }}</p> }
        @if (error()) {
          <section class="mt-5 rounded-2xl border border-[#D9A5A0] bg-white p-5 sm:p-7" role="alert">
            <h2 class="font-display text-xl font-extrabold text-[#7A1810]">Requests could not be loaded</h2>
            <p class="mt-2 text-sm leading-6 text-[#53615F]">{{ error() }}</p>
            <button type="button" (click)="loadRequests()" class="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#0A6B6B] px-4 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button>
          </section>
        } @else if (loading()) {
          <section class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-6" role="status"><p class="font-semibold text-[#0B3B3B]">Loading teacher requests…</p><div class="mt-4 h-2 animate-pulse rounded-full bg-[#E8F2F0]"></div></section>
        } @else if (requests().length === 0) {
          <section class="mt-5 rounded-2xl border border-dashed border-[#B9C9C3] bg-white p-6 sm:p-8" role="status"><span class="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAF5EF] text-xl font-extrabold text-[#176346]" aria-hidden="true">✓</span><h2 class="font-display mt-4 text-xl font-extrabold text-[#0B3B3B]">No pending requests</h2><p class="mt-2 max-w-xl text-sm leading-6 text-[#53615F]">New teacher applications will appear here when they sign up.</p><button type="button" (click)="loadRequests()" class="mt-4 min-h-11 rounded-lg border border-[#0A6B6B] px-4 font-bold text-[#075B5B] hover:bg-[#F1F8F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Refresh</button></section>
        } @else {
          <section class="mt-5"><div class="mb-3 flex flex-wrap items-end justify-between gap-3"><div><h3 id="pending-heading" class="font-display text-2xl font-extrabold text-[#0B3B3B]">Pending applications</h3><p class="mt-1 text-sm text-[#53615F]">{{ requests().length }} {{ requests().length === 1 ? 'teacher is' : 'teachers are' }} waiting for a decision.</p></div><button type="button" (click)="loadRequests()" [disabled]="loading() || workingId() !== null" class="min-h-11 rounded-lg border border-[#0A6B6B] px-4 text-sm font-bold text-[#075B5B] hover:bg-white disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Refresh</button></div>
            <ul class="space-y-3 p-0">@for (request of requests(); track request.id) {<li><article class="rounded-2xl border border-[#DDE6E1] bg-white p-5 shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-5 sm:p-6"><div><h3 class="break-all font-bold text-[#0B3B3B]">{{ request.email }}</h3><p class="mt-1 text-sm text-[#53615F]">Requested <time [attr.datetime]="request.createdAt">{{ request.createdAt | date:'mediumDate' }}</time></p></div><div class="mt-4 flex flex-col gap-2 sm:mt-0 sm:flex-row"> <button type="button" (click)="approve(request)" [disabled]="workingId() !== null" class="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#0A6B6B] px-4 text-sm font-extrabold text-white hover:bg-[#084F4F] disabled:cursor-wait disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">{{ workingId() === request.id ? 'Approving…' : 'Approve teacher' }}</button><button type="button" (click)="reject(request)" [disabled]="workingId() !== null" class="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#A83D35] px-4 text-sm font-bold text-[#8B241D] hover:bg-[#FFF5F3] disabled:cursor-wait disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">{{ workingId() === request.id ? 'Saving…' : 'Reject' }}</button></div></article></li>}</ul>
          </section>
        }
    </section>
  `,
})
export class AdminTeacherRequestsComponent implements OnInit {
  private readonly http = inject(HttpClient);
  protected readonly requests = signal<PendingTeacher[]>([]);
  protected readonly loading = signal(true);
  protected readonly workingId = signal<number | null>(null);
  protected readonly error = signal('');
  protected readonly notice = signal('');

  ngOnInit(): void { this.loadRequests(); }

  protected loadRequests(): void {
    this.loading.set(true);
    this.error.set('');
    this.notice.set('');
    this.http.get<PendingTeacher[]>('/api/admin/teachers/pending').pipe(finalize(() => this.loading.set(false))).subscribe({
      next: (requests) => this.requests.set(requests),
      error: (response) => this.error.set(response.status === 403
        ? 'Your current session does not have administrator access. Sign in again with the configured admin Google account.'
        : 'Check your connection and try loading the requests again.'),
    });
  }

  protected approve(request: PendingTeacher): void { this.updateRequest(request, 'approve'); }
  protected reject(request: PendingTeacher): void { this.updateRequest(request, 'reject'); }

  private updateRequest(request: PendingTeacher, action: 'approve' | 'reject'): void {
    if (this.workingId() !== null) return;
    this.workingId.set(request.id);
    this.error.set('');
    this.notice.set('');
    this.http.post<void>(`/api/admin/teachers/${request.id}/${action}`, null)
      .pipe(finalize(() => this.workingId.set(null)))
      .subscribe({
        next: () => {
          this.requests.update((current) => current.filter((item) => item.id !== request.id));
          this.notice.set(action === 'approve' ? `${request.email} is now an approved teacher.` : `The request from ${request.email} was rejected.`);
        },
        error: (response) => this.error.set(response.status === 403
          ? 'Your session no longer has administrator access. Sign in again and retry.'
          : `The request for ${request.email} could not be ${action === 'approve' ? 'approved' : 'rejected'}. It is still in the list; retry when ready.`),
      });
  }
}
