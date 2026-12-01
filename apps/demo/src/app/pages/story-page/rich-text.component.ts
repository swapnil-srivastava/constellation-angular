import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Part, Rich, SOURCES } from './story-content';

/** Renders a Rich text list: plain text, citation links to the source list, and placeholders. */
@Component({
  selector: 'app-rich-text',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Kept on one line on purpose: line breaks here would add spaces before punctuation next to citations and placeholders.
  // prettier-ignore
  template: `@for (part of parts(); track $index) {@if (citeOf(part); as id) {@if (links()) {<sup><a class="cite" [href]="hrefOf(id)" (click)="goTo($event, id)" [attr.aria-label]="'Source ' + id + ': ' + titleOf(id)">[{{ id }}]</a></sup>} @else {<sup>[{{ id }}]</sup>}} @else if (placeholderOf(part); as text) {<mark class="placeholder"><span class="visually-hidden">to be supplied: </span>[{{ text }}]</mark>} @else {{{ part }}}}`,
  styles: `
    .cite {
      color: var(--mat-sys-primary);
      font-weight: 500;
      text-decoration: underline;
      padding: 0 1px;
    }
    .cite:focus-visible {
      outline: 2px solid var(--mat-sys-primary);
      outline-offset: 2px;
    }
    .placeholder {
      background: var(--mat-sys-tertiary-container);
      color: var(--mat-sys-on-tertiary-container);
      border-radius: 4px;
      padding: 0 4px;
      font-weight: 500;
    }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
      border: 0;
    }
  `
})
export class RichTextComponent {
  readonly parts = input.required<Rich>();
  /** Off on slides, where the sources have their own slide instead of an anchor on the page. */
  readonly links = input(true);

  protected citeOf(part: Part): number | null {
    return typeof part === 'object' && 'cite' in part ? part.cite : null;
  }

  protected placeholderOf(part: Part): string | null {
    return typeof part === 'object' && 'placeholder' in part ? part.placeholder : null;
  }

  private readonly location = inject(Location);

  /** Full path plus fragment: a bare "#source-n" would resolve against <base href="/"> and leave the page. */
  protected hrefOf(id: number): string {
    return `${this.location.path()}#source-${id}`;
  }

  /**
   * Moves focus to the source, which also scrolls it into view. Done by hand because the router ignores a second
   * click on the same fragment, and its anchor scrolling does not move focus for keyboard and screen reader users.
   */
  protected goTo(event: MouseEvent, id: number): void {
    const target = document.getElementById(`source-${id}`);
    if (!target || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    target.focus();
    history.replaceState(history.state, '', this.hrefOf(id));
  }

  protected titleOf(id: number): string {
    return SOURCES.find(s => s.id === id)?.title ?? '';
  }
}
