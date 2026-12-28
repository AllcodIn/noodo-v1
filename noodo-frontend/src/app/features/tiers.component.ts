import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-tiers',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="header"><span>👥 Clients & Factures</span></div>
    <div *ngFor="let f of factures" class="card">
      <div style="display:flex; justify-content:space-between;">
        <b>{{ f.tiersNom }} ({{ f.reference }})</b>
        <span [ngClass]="f.statut==='EN_RETARD'?'badge-rouge':(f.statut==='PAYE'?'badge-vert':'badge-orange')">{{ f.statut }}</span>
      </div>
      <p style="margin:8px 0;">Reste à encaisser : <b>{{ f.resteAPayer | number }} FCFA</b> / {{ f.montantTotal | number }} F</p>
      <button *ngIf="f.resteAPayer > 0" class="btn btn-bleu" (click)="regler(f)">+ Enregistrer un règlement</button>
    </div>
  `
})
export class TiersComponent implements OnInit {
  factures: any[] = [];
  constructor(private api: ApiService) {}
  async ngOnInit() { this.factures = await this.api.getFactures(); }
  async regler(f: any) {
    const m = prompt(`Montant versé par ${f.tiersNom} (FCFA) :`, f.resteAPayer);
    if (!m) return;
    await this.api.addReglement(f.id, Number(m));
    this.factures = await this.api.getFactures();
  }
}
