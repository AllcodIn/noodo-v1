import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="padding: 24px 16px;">
      <div style="text-align:center; margin: 24px 0;">
        <span style="background:#14305C; color:#fff; padding:12px 24px; border-radius:12px; font-size:26px; font-weight:800;">NOODO</span>
        <p style="margin-top:14px; font-size:15px;">Gérez votre argent simplement,<br>sans jargon comptable.</p>
      </div>
      <div class="card">
        <label><b>Téléphone (+226)</b></label>
        <input [(ngModel)]="telephone" placeholder="+22670000001">
        <label><b>Mot de passe</b></label>
        <input type="password" [(ngModel)]="motDePasse" placeholder="••••••••">
        <p *ngIf="erreur" class="badge-rouge">{{ erreur }}</p>
        <button class="btn btn-orange" (click)="seConnecter()">SE CONNECTER</button>
      </div>
    </div>
  `
})
export class LoginComponent {
  telephone = '+22670000001';
  motDePasse = 'Qualiser2026';
  erreur = '';

  constructor(private api: ApiService, private router: Router) {}

  async seConnecter() {
    this.erreur = '';
    try {
      await this.api.login(this.telephone, this.motDePasse);
      this.router.navigate(['/dashboard']);
    } catch (e: any) {
      this.erreur = e?.error?.erreur || 'Erreur de connexion au serveur.';
    }
  }
}
