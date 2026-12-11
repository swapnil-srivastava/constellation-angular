import { Routes } from '@angular/router';
import { JourneyPageComponent } from './journey-page/journey-page.component';
import { StartPageComponent } from './start-page/start-page.component';

export const routes: Routes = [
  { path: '', component: StartPageComponent, title: 'Share your data with Ockto (test version)' },
  // The page shown inside the iframe. Stands in for Ockto's web embed URL.
  { path: 'journey', component: JourneyPageComponent, title: 'Ockto journey (test version)' },
  { path: '**', redirectTo: '' }
];
