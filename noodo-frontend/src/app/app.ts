import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <router-outlet></router-outlet>
    <nav *ngIf="router.url !== '/login'" style="position:fixed; bottom:0; width:100%; max-width:430px; height:58px; background:#14305C; display:flex; justify-content:space-around; align-items:center; z-index:99;">
      <a routerLink="/dashboard" routerLinkActive="active" style="color:#fff; text-decoration:none; font-size:12px; font-weight:700;">🏠 Accueil</a>
      <a routerLink="/saisie" routerLinkActive="active" style="color:#fff; text-decoration:none; font-size:12px; font-weight:700;">📒 Journal</a>
      <a routerLink="/tiers" routerLinkActive="active" style="color:#fff; text-decoration:none; font-size:12px; font-weight:700;">👥 Tiers</a>
      <a routerLink="/noeuds" routerLinkActive="active" style="color:#fff; text-decoration:none; font-size:12px; font-weight:700;">🪢 Nœuds</a>
    </nav>
  `,
  styles: [`.active { color: #FF7900 !important; }`]
})
export class AppComponent {
  constructor(public router: Router) {}
}
export { AppComponent as App };
