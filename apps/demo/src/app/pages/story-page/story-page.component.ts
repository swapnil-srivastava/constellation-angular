import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RichTextComponent } from './rich-text.component';
import { BUSINESS_CASE, EVIDENCE, HERO, PROBLEM, PROOF, REGULATION, SOURCES, TRACKS, WHY_NOW } from './story-content';

/** "Why AI for Pega": the business story behind the live case. Spec: docs/specs/2026-12-01-business-story-page.md */
@Component({
  selector: 'app-story-page',
  imports: [RichTextComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './story-page.component.html',
  styleUrl: './story-page.component.scss'
})
export class StoryPageComponent {
  protected readonly hero = HERO;
  protected readonly problem = PROBLEM;
  protected readonly whyNow = WHY_NOW;
  protected readonly tracks = TRACKS;
  protected readonly proof = PROOF;
  protected readonly evidence = EVIDENCE;
  protected readonly regulation = REGULATION;
  protected readonly businessCase = BUSINESS_CASE;
  protected readonly sources = SOURCES;

  protected isInternal(href: string): boolean {
    return href.startsWith('/');
  }
}
