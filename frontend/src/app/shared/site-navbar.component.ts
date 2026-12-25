import { DOCUMENT } from '@angular/common';
import { Component, ElementRef, HostListener, ViewChild, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { catchError, of } from 'rxjs';

import { AuthService } from '../auth/auth.service';
import { isAvatarEmoji } from './avatar-options';
import { EasterEggService } from './easter-egg.service';

@Component({
  selector: 'app-site-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header #navbarHeader [class.-translate-y-full]="navHidden()" [attr.inert]="navHidden() ? '' : null" class="sticky top-0 z-40 border-b border-[#E6ECEA] bg-[var(--navbar-bg)] text-[var(--navbar-text)] shadow-[0_2px_10px_rgba(11,59,59,0.035)] backdrop-blur-md transition-[background-color,color,transform] duration-300 ease-out motion-reduce:transition-none">
      <div class="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8 lg:px-12">
        <a routerLink="/" (click)="easterEgg.registerLogoClick()" aria-label="9issemi home" class="inline-flex shrink-0 items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">
          <img src="tiny_logo.png" alt="" class="h-12 w-auto object-contain sm:h-14" />
          <span class="font-display text-lg font-extrabold tracking-[-0.04em] text-[var(--navbar-brand)] sm:text-xl">9issemi</span>
        </a>

        <nav aria-label="Main navigation" class="hidden items-center gap-2 lg:flex lg:gap-3">
          <a routerLink="/2-bac" routerLinkActive="bg-[var(--navbar-action-bg)] text-white hover:text-white" ariaCurrentWhenActive="page" [routerLinkActiveOptions]="{ exact: false }" class="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-[var(--navbar-link)] hover:text-[var(--navbar-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]">Courses</a>
          <a routerLink="/placement-test" routerLinkActive="bg-[var(--navbar-action-bg)] text-white hover:text-white" ariaCurrentWhenActive="page" class="inline-flex min-h-11 items-center justify-center rounded-lg px-3 text-sm font-semibold text-[var(--navbar-link)] hover:text-[var(--navbar-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]">Placement Test</a>
          <a routerLink="/2-bac/tenses" routerLinkActive="bg-[var(--navbar-action-bg)] text-white hover:text-white" ariaCurrentWhenActive="page" class="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-[var(--navbar-link)] hover:text-[var(--navbar-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]">Tenses</a>
        </nav>

        <div #accountBoundary class="relative hidden shrink-0 items-center gap-2 lg:flex">
          @if (auth.currentUser(); as user) {
            <button #accountButton type="button" (click)="toggleAccountMenu()" [attr.aria-label]="'Open account menu for ' + accountName()" aria-controls="account-menu" [attr.aria-expanded]="menuOpen()" [attr.title]="accountName()" class="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#E5E7E5] bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-[#12302F] transition-colors hover:border-[#0A6B6B]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">
              <span class="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0A6B6B] px-1 text-xs font-extrabold text-white" aria-hidden="true">
                @if (user.profilePictureUrl && !isAvatarEmoji(user.profilePictureUrl)) {
                  <img [src]="user.profilePictureUrl" alt="" class="h-full w-full object-cover" />
                } @else if (isAvatarEmoji(user.profilePictureUrl)) {
                  <span class="text-lg">{{ user.profilePictureUrl }}</span>
                } @else {
                  {{ accountAbbreviation() }}
                }
              </span>
              @if (accountName().length <= 14) { <span class="hidden max-w-40 truncate sm:inline">{{ accountName() }}</span> }
              <svg class="h-4 w-4 shrink-0 text-[var(--navbar-text)] transition-transform" [class.rotate-180]="menuOpen()" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M5.22 7.47a.75.75 0 0 1 1.06 0L10 11.19l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.53a.75.75 0 0 1 0-1.06Z" clip-rule="evenodd" /></svg>
            </button>
            @if (menuOpen()) {
              <div id="account-menu" class="absolute right-0 top-full z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#E5E7E5] bg-white shadow-xl shadow-[#0B3B3B]/15">
                <nav aria-label="Account" class="p-2">
                  <a routerLink="/profile" (click)="closeMenu()" class="flex min-h-14 items-center gap-3 rounded-xl px-3 py-2 hover:bg-[#F1F8F5] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0A6B6B]">
                    <span class="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8F2F0] text-xs font-extrabold text-[#0A6B6B]" aria-hidden="true">
                      @if (user.profilePictureUrl && !isAvatarEmoji(user.profilePictureUrl)) {
                        <img [src]="user.profilePictureUrl" alt="" class="h-full w-full object-cover" />
                      } @else if (isAvatarEmoji(user.profilePictureUrl)) {
                        <span class="text-xl">{{ user.profilePictureUrl }}</span>
                      } @else {
                        {{ accountAbbreviation() }}
                      }
                    </span>
                    <span class="min-w-0"><span class="block truncate font-bold text-[#0B3B3B]">{{ accountName() }}</span><span class="block text-xs text-[#667575]">Profile</span></span>
                  </a>
                  <a routerLink="/dashboard" (click)="closeMenu()" class="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-[#173E3D] hover:bg-[#F1F8F5] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0A6B6B]">Dashboard</a>
                </nav>
                <div class="border-t border-[#E5E7E5] px-4 py-3">
                  <label for="navbar-language" class="block text-sm font-bold text-[#0B3B3B]">Language</label>
                  <select id="navbar-language" [value]="preferredLanguage()" (change)="saveLanguage($any($event.target).value)" class="mt-2 min-h-11 w-full rounded-lg border border-[#C9D1CF] bg-white px-3 text-sm font-semibold text-[#173E3D] focus:border-[#0A6B6B] focus:outline-2 focus:outline-offset-2 focus:outline-[#0A6B6B]">
                    <option value="en">English</option><option value="fr">Français</option><option value="ar">العربية</option>
                  </select>
                  <p class="mt-2 text-xs leading-5 text-[#667575]">Preference is saved on this device. Interface translations are not enabled yet.</p>
                  @if (languageMessage()) { <p class="mt-2 text-xs font-semibold text-[#176346]" role="status">{{ languageMessage() }}</p> }
                </div>
                <div class="border-t border-[#E5E7E5] p-2">
                  <button type="button" (click)="signOut()" class="flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm font-semibold text-[#0A6B6B] hover:bg-[#F1F8F5] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0A6B6B]">Sign out</button>
                </div>
              </div>
            }
          } @else {
            <div class="hidden items-center gap-2 lg:flex">
              <a routerLink="/sign-in" class="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-[var(--navbar-link)] hover:text-[var(--navbar-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]">Sign in</a>
              <a routerLink="/sign-up" class="inline-flex min-h-11 items-center rounded-lg border border-[var(--navbar-link)] px-3 text-sm font-semibold text-[var(--navbar-link)] hover:text-[var(--navbar-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]">Sign up</a>
            </div>
          }
        </div>

        <button #mobileNavButton type="button" (click)="toggleMobileNav()" [attr.aria-expanded]="mobileNavOpen()" aria-controls="mobile-navigation" [attr.aria-label]="mobileNavOpen() ? 'Close navigation menu' : 'Open navigation menu'" class="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[var(--navbar-text)] hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623] lg:hidden">
          @if (mobileNavOpen()) {
            <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m6 6 12 12M18 6 6 18" /></svg>
          } @else {
            <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
          }
        </button>
      </div>

      <nav id="mobile-navigation" aria-label="Mobile navigation" [class.hidden]="!mobileNavOpen()" [attr.inert]="mobileNavOpen() ? null : ''" [attr.aria-hidden]="mobileNavOpen() ? null : 'true'" class="border-t border-[var(--navbar-text)]/15 px-4 py-3 lg:hidden">
        <div class="mx-auto flex max-w-7xl flex-col gap-1">
          @if (auth.currentUser(); as user) {
            <div #mobileAccountBoundary class="mb-2 border-b border-[var(--navbar-text)]/15 pb-3">
              <button #mobileAccountButton type="button" (click)="toggleMobileAccountMenu()" aria-controls="mobile-account-menu" [attr.aria-expanded]="menuOpen()" [attr.aria-label]="'Account menu for ' + accountName()" class="flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-bold text-[var(--navbar-text)] hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0A6B6B] px-1 text-xs font-extrabold text-white" aria-hidden="true">
                  @if (user.profilePictureUrl && !isAvatarEmoji(user.profilePictureUrl)) {
                    <img [src]="user.profilePictureUrl" alt="" class="h-full w-full object-cover" />
                  } @else if (isAvatarEmoji(user.profilePictureUrl)) {
                    <span class="text-xl">{{ user.profilePictureUrl }}</span>
                  } @else {
                    {{ accountAbbreviation() }}
                  }
                </span>
                <span class="min-w-0 flex-1 truncate">{{ accountName() }}</span>
                <svg class="h-4 w-4 shrink-0 transition-transform" [class.rotate-180]="menuOpen()" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M5.22 7.47a.75.75 0 0 1 1.06 0L10 11.19l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.53a.75.75 0 0 1 0-1.06Z" clip-rule="evenodd" /></svg>
              </button>
              @if (menuOpen()) {
                <div id="mobile-account-menu" class="mt-1 rounded-xl bg-black/5 p-2">
                  <a routerLink="/profile" (click)="closeMenu(); closeMobileNav()" class="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]">Profile</a>
                  <a routerLink="/dashboard" (click)="closeMenu(); closeMobileNav()" class="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]">Dashboard</a>
                  <label for="mobile-navbar-language" class="mt-2 block px-3 text-xs font-bold">Language</label>
                  <select id="mobile-navbar-language" [value]="preferredLanguage()" (change)="saveLanguage($any($event.target).value)" class="mt-1 min-h-11 w-full rounded-lg border border-[var(--navbar-text)]/20 bg-white px-3 text-sm font-semibold text-[#173E3D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]">
                    <option value="en">English</option><option value="fr">Français</option><option value="ar">العربية</option>
                  </select>
                  @if (languageMessage()) { <p class="px-3 pt-2 text-xs font-semibold" role="status">{{ languageMessage() }}</p> }
                  <button type="button" (click)="signOut()" class="mt-1 flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm font-semibold text-[var(--navbar-text)] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]">Sign out</button>
                </div>
              }
            </div>
          }
          <a routerLink="/2-bac" (click)="closeMobileNav()" routerLinkActive="bg-[var(--navbar-action-bg)] text-white hover:text-white" ariaCurrentWhenActive="page" [routerLinkActiveOptions]="{ exact: false }" class="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-[var(--navbar-link)] hover:bg-black/5 hover:text-[var(--navbar-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]">Courses</a>
          <a routerLink="/placement-test" (click)="closeMobileNav()" routerLinkActive="bg-[var(--navbar-action-bg)] text-white hover:text-white" ariaCurrentWhenActive="page" class="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-[var(--navbar-link)] hover:bg-black/5 hover:text-[var(--navbar-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]">Placement Test</a>
          <a routerLink="/2-bac/tenses" (click)="closeMobileNav()" routerLinkActive="bg-[var(--navbar-action-bg)] text-white hover:text-white" ariaCurrentWhenActive="page" class="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-[var(--navbar-link)] hover:bg-black/5 hover:text-[var(--navbar-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]">Tenses</a>
          @if (!auth.currentUser()) {
            <div class="mt-2 flex gap-2 border-t border-[var(--navbar-text)]/15 pt-3">
              <a routerLink="/sign-in" (click)="closeMobileNav()" class="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg px-3 text-sm font-semibold text-[var(--navbar-link)] hover:text-[var(--navbar-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]">Sign in</a>
              <a routerLink="/sign-up" (click)="closeMobileNav()" class="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg border border-[var(--navbar-link)] px-3 text-sm font-semibold text-[var(--navbar-link)] hover:text-[var(--navbar-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5A623]">Sign up</a>
            </div>
          }
        </div>
      </nav>
    </header>

    @if (easterEgg.secretFound()) {
      <div class="fixed bottom-5 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-between gap-4 rounded-2xl border border-[#F5C56D] bg-[#0B3B3B] px-5 py-4 text-white shadow-xl" role="status" aria-live="polite">
        <p class="font-semibold">🤫 You found the secret! +50 Bonus Points!</p>
        <button type="button" (click)="easterEgg.dismiss()" aria-label="Dismiss secret found message" class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">×</button>
      </div>
    }
  `,
})
export class SiteNavbarComponent {
  protected readonly auth = inject(AuthService);
  protected readonly easterEgg = inject(EasterEggService);
  protected readonly isAvatarEmoji = isAvatarEmoji;
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  protected readonly navHidden = signal(false);
  private lastScrollY = 0;
  protected readonly menuOpen = signal(false);
  protected readonly mobileNavOpen = signal(false);
  protected readonly preferredLanguage = signal<'en' | 'fr' | 'ar'>(this.readPreferredLanguage());
  protected readonly languageMessage = signal('');
  protected readonly accountName = computed(() => {
    const user = this.auth.currentUser();
    return user?.displayName?.trim() || user?.username || 'Account';
  });
  protected readonly accountAbbreviation = computed(() => {
    const words = this.accountName().trim().split(/\s+/).filter(Boolean);
    if (words.length > 1) return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
    return words[0].slice(0, 2).toUpperCase();
  });

  @ViewChild('accountBoundary') private accountBoundary?: ElementRef<HTMLDivElement>;
  @ViewChild('accountButton') private accountButton?: ElementRef<HTMLButtonElement>;
  @ViewChild('mobileNavButton') private mobileNavButton?: ElementRef<HTMLButtonElement>;
  @ViewChild('mobileAccountBoundary') private mobileAccountBoundary?: ElementRef<HTMLDivElement>;
  @ViewChild('mobileAccountButton') private mobileAccountButton?: ElementRef<HTMLButtonElement>;

  constructor() {
    this.auth.me().pipe(catchError(() => of(null))).subscribe();
  }

  @ViewChild('navbarHeader') private navbarHeader?: ElementRef<HTMLElement>;

  @HostListener('window:scroll')
  protected onWindowScroll(): void {
    const currentY = Math.max(0, this.document.defaultView?.scrollY ?? 0);
    if (currentY <= 72) {
      this.navHidden.set(false);
      this.lastScrollY = currentY;
      return;
    }

    if (this.navbarHeader?.nativeElement.contains(this.document.activeElement)) {
      this.navHidden.set(false);
      this.lastScrollY = currentY;
      return;
    }

    const movement = currentY - this.lastScrollY;
    if (Math.abs(movement) < 8) return;
    this.navHidden.set(movement > 0);
    this.lastScrollY = currentY;
  }

  @HostListener('window:resize')
  protected onWindowResize(): void {
    if ((this.document.defaultView?.innerWidth ?? 0) >= 1024) this.closeMobileNav();
  }

  protected signOut(): void {
    this.closeMenu();
    this.closeMobileNav();
    this.auth.logout().subscribe({
      next: () => void this.router.navigate(['/sign-in']),
    });
  }

  protected closeMenu(): void { this.menuOpen.set(false); }

  protected toggleMobileNav(): void {
    this.menuOpen.set(false);
    this.mobileNavOpen.update((open) => !open);
  }

  protected toggleAccountMenu(): void {
    this.closeMobileNav();
    this.menuOpen.update((open) => !open);
  }

  protected toggleMobileAccountMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMobileNav(): void { this.mobileNavOpen.set(false); }

  protected saveLanguage(value: string): void {
    if (value !== 'en' && value !== 'fr' && value !== 'ar') return;
    this.preferredLanguage.set(value);
    this.languageMessage.set('Language preference saved on this device.');
    try { localStorage.setItem('preferredLanguage', value); } catch { /* Keep the selected value for this session. */ }
  }

  private readPreferredLanguage(): 'en' | 'fr' | 'ar' {
    try {
      const value = localStorage.getItem('preferredLanguage');
      return value === 'fr' || value === 'ar' ? value : 'en';
    } catch { return 'en'; }
  }

  @HostListener('document:click', ['$event'])
  protected closeOnOutsideClick(event: MouseEvent): void {
    const target = event.target as Node;
    const insideDesktopAccount = this.accountBoundary?.nativeElement.contains(target) ?? false;
    const insideMobileAccount = this.mobileAccountBoundary?.nativeElement.contains(target) ?? false;
    if (this.menuOpen() && !insideDesktopAccount && !insideMobileAccount) this.closeMenu();
    if (this.mobileNavOpen() && !this.navbarHeader?.nativeElement.contains(target)) this.closeMobileNav();
  }

  @HostListener('document:keydown.escape')
  protected closeOnEscape(): void {
    if (this.menuOpen() && this.mobileNavOpen()) {
      this.closeMenu();
      this.mobileAccountButton?.nativeElement.focus();
      return;
    }
    if (this.mobileNavOpen()) {
      this.closeMobileNav();
      this.mobileNavButton?.nativeElement.focus();
      return;
    }
    if (this.menuOpen()) {
      this.closeMenu();
      this.accountButton?.nativeElement.focus();
    }
  }
}
