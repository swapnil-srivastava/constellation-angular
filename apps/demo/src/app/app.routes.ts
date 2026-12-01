import { Routes } from '@angular/router';
import { CasePageComponent } from './pages/case-page/case-page.component';

export const routes: Routes = [
  {
    path: '',
    component: CasePageComponent,
    title: 'Live case · Constellation demo',
    canDeactivate: [(page: CasePageComponent) => page.canLeave()]
  },
  {
    path: 'story',
    loadComponent: () => import('./pages/story-page/story-page.component').then(m => m.StoryPageComponent),
    title: 'Why AI for Pega · Constellation demo'
  },
  { path: '**', redirectTo: '' }
];
