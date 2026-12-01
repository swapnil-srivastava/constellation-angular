import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, Injector, afterNextRender, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';

/** App shell: header nav and the routed page. Pages: case-page (/), story-page (/story) and slides-page (/slides/:n). */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#main" (click)="skipToMain($event)">Skip to main content</a>
    <header class="app-header">
      <span class="app-name">Constellation case demo</span>
      <nav aria-label="Main">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" ariaCurrentWhenActive="page">Live case</a>
        <a routerLink="/story" routerLinkActive="active" ariaCurrentWhenActive="page">Why AI for Pega</a>
        <a routerLink="/slides" routerLinkActive="active" ariaCurrentWhenActive="page">Slides</a>
      </nav>
    </header>

    <main #main id="main" class="app-main" tabindex="-1">
      <router-outlet />
    </main>
  `,
  styles: `
    :host {
      display: block;
    }
    .skip-link {
      position: absolute;
      left: 8px;
      top: -48px;
      z-index: 10;
      padding: 8px 16px;
      background: var(--mat-sys-surface);
      color: var(--mat-sys-on-surface);
      border-radius: 4px;
    }
    .skip-link:focus {
      top: 8px;
    }
    .app-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px 24px;
      min-height: 56px;
      padding: 0 16px;
      background: var(--mat-sys-primary);
      color: var(--mat-sys-on-primary);
      font: var(--mat-sys-title-medium);
    }
    nav {
      display: flex;
      gap: 4px;
    }
    nav a {
      color: var(--mat-sys-on-primary);
      font: var(--mat-sys-label-large);
      text-decoration: none;
      padding: 10px 12px;
      border-bottom: 3px solid transparent;
    }
    nav a.active {
      border-bottom-color: var(--mat-sys-on-primary);
    }
    nav a:focus-visible,
    .skip-link:focus-visible {
      outline: 2px solid var(--mat-sys-on-primary);
      outline-offset: 2px;
    }
    .skip-link:focus-visible {
      outline-color: var(--mat-sys-primary);
    }
    .app-main {
      padding: 24px 16px 48px;
    }
    .app-main:focus {
      outline: none;
    }
  `
})
export class AppComponent {
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  private readonly injector = inject(Injector);

  constructor() {
    // After an in-app navigation, move focus to the new page's heading so screen reader users hear it.
    let first = true;
    let previous = '';
    inject(Router)
      .events.pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(inject(DestroyRef))
      )
      .subscribe(e => {
        const from = previous;
        previous = e.urlAfterRedirects;
        if (first) {
          first = false;
          return;
        }
        if (e.urlAfterRedirects.includes('#')) return; // fragment links scroll to their target instead
        // Within the deck, focus stays on the control the presenter used; the deck announces the new slide itself.
        if (isSlides(from) && isSlides(e.urlAfterRedirects)) return;
        // preventScroll keeps the position the router restores on Back and Forward.
        afterNextRender(() => (this.main().nativeElement.querySelector('h1') as HTMLElement | null)?.focus({ preventScroll: true }), {
          injector: this.injector
        });
      });
  }

  /** The skip link would resolve against <base href="/"> and leave the page, so focus main directly. */
  skipToMain(event: Event): void {
    event.preventDefault();
    this.main().nativeElement.focus();
  }
}

function isSlides(url: string): boolean {
  return url === '/slides' || url.startsWith('/slides/');
}
