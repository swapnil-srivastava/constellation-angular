import { Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AppComponent } from './app.component';

@Component({ template: '<h1>Stub</h1>' })
class StubPageComponent {}

describe('AppComponent (shell)', () => {
  let fixture: ComponentFixture<AppComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: '', component: StubPageComponent },
          { path: 'story', component: StubPageComponent }
        ])
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(AppComponent);
    el = fixture.nativeElement as HTMLElement;
    await TestBed.inject(Router).navigateByUrl('/story');
    await fixture.whenStable();
  });

  const link = (name: string) =>
    Array.from(el.querySelectorAll('header nav a')).find(a => a.textContent?.trim() === name) as HTMLAnchorElement | undefined;

  it('has a header nav with links to the live case and the story page', () => {
    expect(el.querySelector('header nav')?.getAttribute('aria-label')).toBeTruthy();
    expect(link('Live case')?.getAttribute('href')).toBe('/');
    expect(link('Why AI for Pega')?.getAttribute('href')).toBe('/story');
    expect(link('Slides')?.getAttribute('href')).toBe('/slides');
  });

  it('marks the active link with aria-current', () => {
    expect(link('Why AI for Pega')?.getAttribute('aria-current')).toBe('page');
    expect(link('Live case')?.hasAttribute('aria-current')).toBe(false);
  });

  it('renders the routed page inside main', () => {
    expect(el.querySelector('main router-outlet')).not.toBeNull();
    expect(el.querySelector('main h1')?.textContent).toBe('Stub');
  });

  it('offers a skip link to the main content', () => {
    const skip = el.querySelector('a.skip-link') as HTMLAnchorElement | null;
    expect(skip?.getAttribute('href')).toBe('#main');
    expect(el.querySelector('main#main')).not.toBeNull();
  });
});
