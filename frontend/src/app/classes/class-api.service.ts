import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of, switchMap } from 'rxjs';

export interface ClassSummary {
  id: number;
  name: string;
  joinCode: string;
  memberCount: number;
  maxMembers: number;
  totalPoints: number;
  rank: number;
  currentUserLeader: boolean;
  currentUserStudent: boolean;
  members: ClassMemberSummary[];
}

export interface ClassMemberSummary {
  userId: number;
  username: string;
  displayName: string | null;
  student: boolean;
  leader: boolean;
}

export interface ClassChatMessage {
  id: number;
  senderName: string;
  content: string;
  createdAt: string;
}

export interface ClassLeaderboardEntry {
  id: number;
  name: string;
  memberCount: number;
  totalPoints: number;
  rank: number;
  currentClass: boolean;
}

export interface ClassMemberLeaderboardEntry {
  rank: number;
  userId: number;
  name: string;
  totalPoints: number;
  currentUser: boolean;
  leader: boolean;
}

export interface LeaderBadgeRequest {
  id: number;
  userId: number;
  name: string;
  createdAt: string;
}

export interface LeaderboardResponse {
  topClasses: ClassLeaderboardEntry[];
  myClass: ClassLeaderboardEntry | null;
  classMembers: ClassMemberLeaderboardEntry[];
  currentUserLeader: boolean;
  currentUserHasPendingLeaderRequest: boolean;
  pendingLeaderRequests: LeaderBadgeRequest[];
}

@Injectable({ providedIn: 'root' })
export class ClassApiService {
  private readonly http = inject(HttpClient);
  private readonly document = inject(DOCUMENT);
  private readonly base = '/api/classes';

  myClass(): Observable<ClassSummary | null> {
    return this.http.get<ClassSummary | null>(`${this.base}/my-class`);
  }

  leaderboard(): Observable<LeaderboardResponse> {
    return this.http.get<LeaderboardResponse>(`${this.base}/leaderboard`);
  }

  create(name: string): Observable<ClassSummary> {
    return this.post<ClassSummary>('', { name });
  }

  join(joinCode: string): Observable<ClassSummary> {
    return this.post<ClassSummary>('/join', { joinCode });
  }

  assignLeader(userId: number): Observable<void> {
    return this.post<void>('/leader', { userId });
  }

  requestLeaderBadge(): Observable<void> {
    return this.post<void>('/leader/request', {});
  }

  reviewLeaderBadgeRequest(requestId: number, approve: boolean): Observable<void> {
    return this.post<void>(`/leader/requests/${requestId}/${approve ? 'approve' : 'decline'}`, {});
  }

  leave(): Observable<void> {
    return this.post<void>('/leave', {});
  }

  chat(): Observable<{ messages: ClassChatMessage[] }> {
    return this.http.get<{ messages: ClassChatMessage[] }>(`${this.base}/chat`);
  }

  sendChatMessage(content: string): Observable<ClassChatMessage> {
    return this.post<ClassChatMessage>('/chat', { content });
  }

  private post<T>(path: string, body: unknown): Observable<T> {
    const csrfReady = /(^|;\s*)XSRF-TOKEN=/.test(this.document.cookie)
      ? of(null)
      : this.http.get('/api/auth/me').pipe(catchError(() => of(null)));
    return csrfReady.pipe(switchMap(() => this.http.post<T>(`${this.base}${path}`, body)));
  }
}
