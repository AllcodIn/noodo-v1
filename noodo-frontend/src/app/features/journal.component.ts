import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-journal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="header"><span>📒 Journal & Saisie</span></div>
    <div class="card">
      <div style="display:flex; gap:8px; margin-bottom:10px;">
        <button class="btn" [style.background]="sens==='RECU'?'#16A34A':'#E5E7EB'" [style.color]="sens==='RECU'?'#fff':'#000'" (click)="sens='RECU'">J'AI REÇU</button>
        <button class="btn" [style.background]="sens==='PAYE'?'#DC2626':'#E5E7EB'" [style.color]="sens==='PAYE'?'#fff':'#000'" (click)="sens='PAYE'">J'AI PAYÉ</button>
      </div>
      <input type="number" [(ngModel)]="montantFcfa" placeholder="Montant en FCFA (ex: 15000)">
      <input [(ngModel)]="libelle" placeholder="Libellé (ex: Vente 3 bols riz gras)">
      <select [(ngModel)]="categorie"><option>Ventes sur place</option><option>Livraison</option><option>Courses & Ingrédients</option></select>
      <button class="btn btn-orange" (click)="enregistrer()">CONFIRMER L'OPÉRATION</button>
      <p *ngIf="msg" class="badge-vert" style="margin-top:8px;">{{ msg }}</p>
    </div>
    <div *ngFor="let op of operations" class="card" [style.opacity]="op.statut==='ANNULE'?0.6:1">
      <div style="display:flex; justify-content:space-between;">
        <b>{{ op.libelle }}</b>
        <span [style.color]="op.sens==='RECU'?'#16A34A':'#DC2626'"><b>{{ op.sens==='RECU'?'+':'-' }}{{ op.montantFcfa | number }} F</b></span>
      </div>
      <small>{{ op.categorie }} • {{ op.statut }}</small>
      <button *ngIf="op.statut==='CONFIRME'" (click)="contrepasser(op)" style="margin-top:8px; background:#1D4E9E; color:#fff; border:none; border-radius:6px; padding:6px 10px; font-size:12px;">↩️ Corriger (Contrepassation)</button>
    </div>
  `
})
export class JournalComponent implements OnInit {
  sens = 'RECU';
  montantFcfa: number | null = null;
  libelle = '';
  categorie = 'Ventes sur place';
  operations: any[] = [];
  msg = '';

  constructor(private api: ApiService) {}

  async ngOnInit() { this.charger(); }

  async charger() {
    if (!this.api.horsLigne) this.operations = await this.api.getOperations();
  }

  async enregistrer() {
    if (!this.montantFcfa || !this.libelle) return;
    const res = await this.api.addOperation({
      sens: this.sens, montantFcfa: Math.round(this.montantFcfa),
      libelle: this.libelle, categorie: this.categorie, moyenPaiement: 'ESPECES'
    });
    this.msg = res.statut === 'EN_ATTENTE_SYNC' ? 'Stocké hors-ligne (prêt à synchroniser)' : 'Opération enregistrée !';
    this.montantFcfa = null; this.libelle = '';
    await this.charger();
  }

  async contrepasser(op: any) {
    const nouveau = prompt(`Nouveau montant corrigé en FCFA pour "${op.libelle}" :`, op.montantFcfa);
    if (!nouveau) return;
    await this.api.contrepasser(op.id, { nouveauMontantFcfa: Number(nouveau), nouveauLibelle: 'Correction : ' + op.libelle });
    this.msg = 'Contrepassation effectuée (écriture inverse + nouvelle écriture) !';
    await this.charger();
  }
}
