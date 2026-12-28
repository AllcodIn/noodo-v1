import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="header">
      <span>Bonjour, {{ user?.prenom || 'Chaïda' }}</span>
      <button (click)="toggleOffline()" style="background:#FF7900; color:#fff; border:none; border-radius:8px; padding:6px 10px; font-weight:700; font-size:12px;">
        {{ api.horsLigne ? '🔴 Hors-ligne' : '🟢 En ligne' }}
      </button>
    </div>
    <div *ngIf="syncMsg" class="card badge-vert">{{ syncMsg }}</div>
    <div class="card" style="text-align:center; border-color:#14305C;" *ngIf="data">
      <div style="font-size:13px; color:#14305C; font-weight:700;">RÉSULTAT NET DE TRÉSORERIE</div>
      <div style="font-size:28px; font-weight:800; color:#14305C; margin:8px 0;">{{ data.resultatNetTresorerie | number }} FCFA</div>
      <small style="color:#6B7280;">{{ data.mentionLegale }}</small>
    </div>
    <div style="display:flex; gap:10px; margin:0 16px;" *ngIf="data">
      <div class="card" style="flex:1; margin:0; background:#DCFCE7;"><b>J'AI REÇU</b><br><span style="font-size:18px; font-weight:800;">{{ data.totalRecu | number }} F</span></div>
      <div class="card" style="flex:1; margin:0; background:#FEE2E2;"><b>J'AI PAYÉ</b><br><span style="font-size:18px; font-weight:800;">{{ data.totalPaye | number }} F</span></div>
    </div>
    <div *ngFor="let a of data?.alertesBudget" class="card" [ngClass]="a.niveau === 'ROUGE' ? 'badge-rouge' : 'badge-orange'">⚠️ {{ a.message }}</div>
    <div style="padding:16px;"><button class="btn btn-orange" routerLink="/saisie">+ NOUVELLE OPÉRATION</button></div>
  `
})
export class DashboardComponent implements OnInit {
  user: any;
  data: any;
  syncMsg = '';

  constructor(public api: ApiService) {}

  async ngOnInit() {
    this.user = this.api.getUser();
    this.charger();
  }

  async charger() {
    this.data = await this.api.getDashboard('MOIS');
  }

  async toggleOffline() {
    this.api.horsLigne = !this.api.horsLigne;
    if (!this.api.horsLigne) {
      const nb = await this.api.syncQueue();
      if (nb > 0) this.syncMsg = `✅ ${nb} opération(s) synchronisée(s) sans doublon !`;
      await this.charger();
    }
  }
}
