import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { RichTextComponent } from '../story-page/rich-text.component';
import { SOURCES } from '../story-page/story-content';
import { SLIDES } from './slides-content';

/** Keys that page only when the slide fits on screen; otherwise they keep scrolling the slide. */
const SCROLL_KEYS = new Set(['PageUp', 'PageDown', 'Home', 'End']);

/** Slide view of the story (/slides/:n). Spec: docs/specs/2026-12-01-story-slides.md */
@Component({
  selector: 'app-slides-page',
  imports: [RichTextComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './slides-page.component.html',
  styleUrl: './slides-page.component.scss',
  host: {
    '(document:keydown)': 'onKey($event)',
    '(document:fullscreenchange)': 'onFullscreenChange()'
  }
})
export class SlidesPageComponent {
  protected readonly slides = SLIDES;
  protected readonly sources = SOURCES;
  protected readonly total = SLIDES.length;
  protected readonly fullscreen = signal(false);
  /** Live-region text. Empty on arrival, because the shell already moves focus to the first slide's heading. */
  protected readonly announcement = signal('');

  private readonly router = inject(Router);
  private readonly deck = viewChild.required<ElementRef<HTMLElement>>('deck');

  private readonly requested = toSignal(inject(ActivatedRoute).paramMap.pipe(map(p => Number(p.get('n') ?? 1))), { initialValue: 1 });

  /** 1-based slide number, clamped to the deck. */
  protected readonly index = computed(() => {
    const n = Math.trunc(this.requested());
    return Number.isFinite(n) ? Math.min(Math.max(n, 1), this.total) : 1;
  });
  protected readonly slide = computed(() => SLIDES[this.index() - 1]);

  constructor() {
    let first = true;
    effect(() => {
      const i = this.index();
      const title = this.slide().title;
      if (first) {
        first = false;
        return;
      }
      untracked(() => {
        this.announcement.set(`Slide ${i} of ${this.total}: ${title}`);
        // In full screen the deck scrolls itself, so start each slide at its top.
        const deck = this.deck().nativeElement;
        if (document.fullscreenElement === deck) deck.scrollTop = 0;
      });
    });
  }

  go(n: number): void {
    const target = Math.min(Math.max(n, 1), this.total);
    if (target === this.index()) return;
    // replaceUrl: Back leaves the deck instead of stepping through every slide.
    void this.router.navigate(['/slides', target], { replaceUrl: true });
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented) return;
    const target = event.target;
    if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (event.key.toLowerCase() === 'f') {
      event.preventDefault();
      this.toggleFullscreen();
      return;
    }
    const moves: Record<string, () => number> = {
      ArrowRight: () => this.index() + 1,
      PageDown: () => this.index() + 1,
      ArrowLeft: () => this.index() - 1,
      PageUp: () => this.index() - 1,
      Home: () => 1,
      End: () => this.total
    };
    const move = moves[event.key];
    if (!move) return;
    if (SCROLL_KEYS.has(event.key) && !this.fitsOnScreen()) return;
    event.preventDefault();
    this.go(move());
  }

  protected toggleFullscreen(): void {
    // The browser can refuse (for example inside an iframe without allow="fullscreen"); the button then does nothing.
    const request = document.fullscreenElement ? document.exitFullscreen() : this.deck().nativeElement.requestFullscreen?.();
    void request?.catch(() => undefined);
  }

  protected onFullscreenChange(): void {
    this.fullscreen.set(!!document.fullscreenElement);
  }

  private fitsOnScreen(): boolean {
    const scroller = document.fullscreenElement ?? document.documentElement;
    return scroller.scrollHeight <= scroller.clientHeight + 1;
  }
}
