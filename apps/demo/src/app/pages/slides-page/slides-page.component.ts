import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { RichTextComponent } from '../story-page/rich-text.component';
import { SOURCES } from '../story-page/story-content';
import { SLIDES } from './slides-content';

/** Slide view of the story (/slides/:n). Spec: docs/specs/2026-12-01-story-slides.md */
@Component({
  selector: 'app-slides-page',
  imports: [RichTextComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './slides-page.component.html',
  styleUrl: './slides-page.component.scss',
  host: { '(document:keydown)': 'onKey($event)' }
})
export class SlidesPageComponent {
  protected readonly slides = SLIDES;
  protected readonly sources = SOURCES;
  protected readonly total = SLIDES.length;

  private readonly router = inject(Router);
  private readonly deck = viewChild.required<ElementRef<HTMLElement>>('deck');

  private readonly requested = toSignal(inject(ActivatedRoute).paramMap.pipe(map(p => Number(p.get('n') ?? 1))), { initialValue: 1 });

  /** 1-based slide number, clamped to the deck. */
  protected readonly index = computed(() => {
    const n = Math.trunc(this.requested());
    return Number.isFinite(n) ? Math.min(Math.max(n, 1), this.total) : 1;
  });
  protected readonly slide = computed(() => SLIDES[this.index() - 1]);

  go(n: number): void {
    const target = Math.min(Math.max(n, 1), this.total);
    if (target === this.index()) return;
    // replaceUrl: Back leaves the deck instead of stepping through every slide.
    void this.router.navigate(['/slides', target], { replaceUrl: true });
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    const target = event.target;
    if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) return;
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
    event.preventDefault();
    this.go(move());
  }

  protected toggleFullscreen(): void {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void this.deck().nativeElement.requestFullscreen?.();
  }
}
