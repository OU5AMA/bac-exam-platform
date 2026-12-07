import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { SiteNavbarComponent } from './shared/site-navbar.component';

@Component({
  imports: [RouterOutlet, SiteNavbarComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('exam-platform-frontend');

  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    const initialUrl = this.document.defaultView?.location.pathname || this.router.url;
    this.applyRouteTheme(initialUrl);

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => this.applyRouteTheme(event.urlAfterRedirects));
  }

  private applyRouteTheme(url: string): void {
    if (url.split(/[?#]/, 1)[0].startsWith('/2-bac/tenses')) {
      this.document.body?.setAttribute('data-theme', 'tenses');
      return;
    }

    this.document.body?.removeAttribute('data-theme');
  }
}
