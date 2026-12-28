import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-epargne',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="header"><span>🪢 Mes Nœuds d'Épargne</span></div>
    <div class="card" style="background:#DBEAFE; color:#1E3A8A; font-size:13px;">ℹ️ Suivi déclaratif : NOODO ne détient aucun argent réel.</div>
    <div *ngFor="let n of noeuds" class="card">
      <b>{{ n.nom }}</b>
      <p style="margin:6px 0;">{{ n.montantEpargne | number }} / {{ n.objectifFcfa | number }} FCFA (<b>{{ n.pourcentage }}%</b>)</p>
      <button class="btn btn-orange" (click)="epargner(n)">+ J'ai mis de côté</button>
    </div>
    <div style="padding:0 16px;">
      <button class="btn btn-outline" (click)="creerNoeud()">+ Créer un Nœud ({{ noeuds.length }}/2 Gratuit)</button>
      <p *ngIf="erreur" class="badge-rouge" style="margin-top:8px;">{{ erreur }}</p>
    </div>
  `
})
export class EpargneComponent implements OnInit {
  noeuds: any[] = [];
  erreur = '';
  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}
  async ngOnInit() {
    this.noeuds = await this.api.getNoeuds();
    this.cdr.detectChanges();
  }
  async epargner(n: any) {
    const m = prompt(`Combien avez-vous mis de côté pour "${n.nom}" (FCFA) ?`, '10000');
    if (!m) return;
    await this.api.addVersementNoeud(n.id, Number(m));
    this.noeuds = await this.api.getNoeuds();
    this.cdr.detectChanges();
  }
  async creerNoeud() {
    this.erreur = '';
    try {
      await this.api.addNoeud({ type: 'NOEUD', nom: 'Nœud : Épargne Tabaski', objectifFcfa: 80000 });
      this.noeuds = await this.api.getNoeuds();
    } catch (e: any) { this.erreur = e?.error?.erreur || 'Limite atteinte'; }
    this.cdr.detectChanges();
  }
}
