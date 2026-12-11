import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { EmbedCaseComponent } from '@swapnil-srivastava/constellation-angular';

/**
 * Read once when the app loads, so the override survives in-app navigation (the nav links drop the query string).
 */
const INITIAL_PARAMS = new URLSearchParams(window.location.search);
const INITIAL_CASE_TYPE = INITIAL_PARAMS.get('caseType') ?? '';
/**
 * Set when the browser comes back from another app (for example Ockto) to continue an open
 * assignment: the case page then opens that assignment instead of creating a case.
 */
let pendingAssignmentId = INITIAL_PARAMS.get('assignmentId') ?? '';

/** Hands out the assignment from the URL once, so coming back to this page later starts fresh. */
function takePendingAssignmentId(): string {
  const id = pendingAssignmentId;
  pendingAssignmentId = '';
  return id;
}

type Status = 'idle' | 'running' | 'cancelled' | 'completed' | 'failed';

const COPY: Record<Status, { title: string; message: string }> = {
  idle: { title: 'Start a case', message: 'Start a new case. The steps and fields come from your Pega application.' },
  running: { title: 'Your case', message: '' },
  completed: { title: 'Case submitted', message: 'Thank you. Your case was submitted.' },
  cancelled: { title: 'Case cancelled', message: 'The case was cancelled. Nothing was submitted.' },
  failed: { title: 'The case could not be started', message: 'Something went wrong while starting the case. Please try again.' }
};

@Component({
  selector: 'app-case-page',
  imports: [EmbedCaseComponent, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 #heading tabindex="-1">{{ copy().title }}</h1>
    <!-- One persistent live region: screen readers announce its text when the status changes -->
    <p role="status" [class.app-status-empty]="!copy().message">{{ copy().message }}</p>
    @switch (status()) {
      @case ('running') {
        <!-- Leave caseType empty to use serverConfig.appMashupCaseType from sdk-config.json -->
        <cx-embed-case
          [caseType]="caseType"
          [assignmentId]="assignmentId"
          (cancelled)="status.set('cancelled')"
          (completed)="status.set('completed')"
          (failed)="status.set('failed')"
        />
      }
      @case ('failed') {
        <button mat-flat-button type="button" (click)="start()">Try again</button>
      }
      @case ('idle') {
        <button mat-flat-button type="button" (click)="start()">Start case</button>
      }
      @default {
        <button mat-flat-button type="button" (click)="start()">Start again</button>
      }
    }
  `,
  styles: `
    :host {
      display: block;
    }
    h1 {
      font: var(--mat-sys-headline-small);
      color: var(--mat-sys-on-background);
      margin: 0 0 12px;
    }
    h1:focus {
      outline: none;
    }
    h1:focus-visible,
    button:focus-visible {
      outline: 2px solid var(--mat-sys-primary);
      outline-offset: 4px;
    }
    .app-status-empty {
      display: none;
    }
    p {
      font: var(--mat-sys-body-large);
      color: var(--mat-sys-on-surface-variant);
      margin: 0 0 24px;
    }
  `
})
export class CasePageComponent {
  /**
   * Case type class to create. Empty uses PEGA_CASE_TYPE from sdk-config.json.
   * For quick tests you can override it in the URL: ?caseType=ORG-App-Work-MyCase
   */
  readonly caseType = INITIAL_CASE_TYPE;
  /** Assignment to reopen on load (?assignmentId=…), used once: "Start again" creates a new case. */
  assignmentId = takePendingAssignmentId();
  readonly status = signal<Status>(this.assignmentId ? 'running' : 'idle');
  protected readonly copy = computed(() => COPY[this.status()]);

  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
  private readonly injector = inject(Injector);
  private firstRender = true;

  constructor() {
    // Move focus to the new screen's heading so keyboard and screen reader users land on it.
    effect(() => {
      this.status();
      if (this.firstRender) {
        this.firstRender = false;
        return;
      }
      afterNextRender(() => this.heading()?.nativeElement.focus(), { injector: this.injector });
    });
  }

  /** Used by the route guard: leaving while a case runs would drop the case from this screen. */
  canLeave(): boolean {
    return this.status() !== 'running' || window.confirm('Leave this case? The screen you are on will be closed.');
  }

  start(): void {
    // "Try again" after a failed reopen reopens the same assignment; anything else creates a new case.
    if (this.status() !== 'failed') this.assignmentId = '';
    this.status.set('running');
  }
}
