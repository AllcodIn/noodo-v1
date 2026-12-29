import {Routes} from '@angular/router';
import {authGuard, guestGuard} from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'auth',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth').then((m) => m.AuthPage),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/mobile-shell').then((m) => m.MobileShell),
    children: [
      {
        path: 'accueil',
        loadComponent: () => import('./pages/accueil').then((m) => m.AccueilPage),
      },
      {
        path: 'journal',
        loadComponent: () => import('./pages/journal').then((m) => m.JournalPage),
      },
      {
        path: 'tiers',
        loadComponent: () => import('./pages/tiers').then((m) => m.TiersPage),
      },
      {
        path: 'noeuds',
        loadComponent: () => import('./pages/noeuds').then((m) => m.NoeudsPage),
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'accueil',
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'accueil',
  },
];
