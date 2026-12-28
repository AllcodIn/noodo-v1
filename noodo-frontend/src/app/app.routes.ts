import { Routes } from '@angular/router';
import { LoginComponent } from './features/login.component';
import { DashboardComponent } from './features/dashboard.component';
import { JournalComponent } from './features/journal.component';
import { TiersComponent } from './features/tiers.component';
import { EpargneComponent } from './features/epargne.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'saisie', component: JournalComponent },
  { path: 'tiers', component: TiersComponent },
  { path: 'noeuds', component: EpargneComponent }
];
