import {HttpErrorResponse} from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {firstValueFrom} from 'rxjs';
import {BottomSheet} from '../components/bottom-sheet';
import {
  Facture,
  FORMULES_TIERS,
  Tiers,
  TiersFormule,
  TiersType,
} from '../models/noodo.models';
import {NetworkQueue} from '../services/network-queue';
import {NoodoApi} from '../services/noodo-api';
import {Toast} from '../services/toast';
import {
  clampPercent,
  extractApiError,
  formatDateFr,
  formatFcfa,
  formatStatutLabel,
  toIntFcfa,
} from '../utils/format';

@Component({
  selector: 'app-tiers',
  imports: [ReactiveFormsModule, BottomSheet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4 animate-fade-in">
      <section class="flex items-center justify-between gap-3">
        <div>
          <p class="text-xs font-medium text-[#14305C]/65">Factures & règlements</p>
          <h1 class="text-xl font-extrabold text-[#14305C]">Tiers</h1>
        </div>
        <button
          type="button"
          (click)="loadFactures()"
          [disabled]="loading()"
          aria-label="Actualiser les factures"
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#14305C] shadow-sm transition-colors hover:bg-[#14305C]/5 active:scale-95 disabled:opacity-50"
        >
          <svg
            class="h-4.5 w-4.5"
            [class.animate-spin]="loading()"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <polyline points="21 3 21 9 15 9" />
          </svg>
        </button>
      </section>

      <section class="rounded-2xl bg-[#14305C] p-5 text-white shadow-sm">
        <p class="text-xs font-medium text-white/75">Total restant à payer</p>
        <p class="mt-1 text-[28px] font-extrabold leading-tight tracking-tight tabular-nums">
          {{ formatAmount(totalResteAPayer()) }}
        </p>
        <p class="mt-2 text-xs text-white/70">
          {{ openCount() }} facture{{ openCount() > 1 ? 's' : '' }} en cours · {{ factures().length }} au total
        </p>
      </section>

      <section class="grid grid-cols-1 gap-2">
        <button
          type="button"
          (click)="openNewFacture()"
          class="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7900] px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#E56C00] active:scale-[0.99] whitespace-nowrap"
        >
          <svg class="h-4.5 w-4.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>Nouvelle Facture</span>
        </button>
        <button
          type="button"
          (click)="openNewTiers()"
          class="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-[#14305C] shadow-sm transition-colors hover:bg-[#14305C]/5 active:scale-[0.99] whitespace-nowrap"
        >
          <svg class="h-4.5 w-4.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>Nouveau Client / Fournisseur</span>
        </button>
      </section>

      @if (tiersLimitBanner()) {
        <section
          role="alert"
          class="rounded-2xl border border-[#FF7900]/40 bg-white p-4 shadow-sm"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <h2 class="text-sm font-bold text-[#14305C]">
                Limite de l'offre gratuite atteinte (5 clients)
              </h2>
              <p class="mt-1 text-xs leading-relaxed text-[#1F2937]/75">
                Votre formule gratuite permet d'enregistrer jusqu'à 5 clients. Passez à l'offre supérieure pour ajouter des clients supplémentaires.
              </p>
            </div>
            <button
              type="button"
              (click)="tiersLimitBanner.set(false)"
              aria-label="Fermer l'alerte"
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFF4E6] text-[#14305C]"
            >
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </section>
      }

      @if (errorMessage() && factures().length === 0) {
        <section class="rounded-2xl bg-white p-5 text-center shadow-sm">
          <h2 class="text-sm font-bold text-[#14305C]">Factures indisponibles</h2>
          <p class="mt-1.5 text-xs leading-relaxed text-[#1F2937]/75">{{ errorMessage() }}</p>
          <button
            type="button"
            (click)="loadFactures()"
            class="mt-4 min-h-[42px] rounded-xl bg-[#14305C] px-5 text-xs font-bold text-white transition-colors hover:bg-[#1D4E9E]"
          >
            Réessayer
          </button>
        </section>
      } @else if (loading() && factures().length === 0) {
        <div class="space-y-3">
          @for (skeleton of [1, 2, 3]; track skeleton) {
            <div class="rounded-2xl bg-white p-4 shadow-sm space-y-2.5">
              <div class="h-4 w-1/2 animate-pulse rounded bg-[#14305C]/10"></div>
              <div class="h-3 w-1/3 animate-pulse rounded bg-[#14305C]/10"></div>
              <div class="h-2 w-full animate-pulse rounded-full bg-[#14305C]/10"></div>
            </div>
          }
        </div>
      } @else if (factures().length === 0) {
        <section class="rounded-2xl bg-white p-6 text-center shadow-sm">
          <p class="text-sm font-bold text-[#14305C]">Aucune facture enregistrée</p>
          <p class="mt-1 text-xs leading-relaxed text-[#1F2937]/70">
            Les factures fournisseurs et clients associées à votre compte apparaîtront ici.
          </p>
        </section>
      } @else {
        <section class="space-y-3">
          @for (facture of factures(); track facture.id) {
            <article class="rounded-2xl bg-white p-4 shadow-sm">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <h2 class="truncate text-sm font-bold text-[#14305C]">
                    {{ facture.tiersNom }}
                  </h2>
                  <p class="mt-0.5 text-xs text-[#1F2937]/65">
                    Réf. {{ facture.reference }}
                    @if (facture.echeance) {
                      <span> · Échéance {{ formatDate(facture.echeance) }}</span>
                    }
                  </p>
                </div>
                <span
                  class="shrink-0 text-xs font-bold whitespace-nowrap"
                  [class]="statusColorClass(facture)"
                >
                  {{ formatStatut(facture.statut) }}
                </span>
              </div>

              <div class="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-[#FFF4E6]">
                <div
                  class="h-full rounded-full transition-all duration-300"
                  [style.width.%]="progressPercent(facture)"
                  [class]="facture.resteAPayer <= 0 ? 'bg-emerald-600' : 'bg-[#1D4E9E]'"
                ></div>
              </div>

              <div class="mt-3 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <p class="text-[11px] text-[#1F2937]/60">Total</p>
                  <p class="mt-0.5 font-bold tabular-nums text-[#14305C]">
                    {{ formatAmount(facture.montantTotal) }}
                  </p>
                </div>
                <div>
                  <p class="text-[11px] text-[#1F2937]/60">Payé</p>
                  <p class="mt-0.5 font-bold tabular-nums text-[#15803D]">
                    {{ formatAmount(facture.montantPaye) }}
                  </p>
                </div>
                <div class="text-right">
                  <p class="text-[11px] text-[#1F2937]/60">Reste</p>
                  <p
                    class="mt-0.5 font-extrabold tabular-nums"
                    [class]="facture.resteAPayer > 0 ? 'text-[#C2410C]' : 'text-[#15803D]'"
                  >
                    {{ formatAmount(facture.resteAPayer) }}
                  </p>
                </div>
              </div>

              @if (facture.resteAPayer > 0) {
                <button
                  type="button"
                  (click)="openReglement(facture)"
                  class="mt-3.5 flex min-h-[42px] w-full items-center justify-center rounded-xl bg-[#FF7900] px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#E56C00] active:scale-[0.99]"
                >
                  Enregistrer un règlement
                </button>
              }
            </article>
          }
        </section>
      }
    </div>

    <app-bottom-sheet
      [open]="Boolean(selectedFacture())"
      title="Enregistrer un règlement"
      [subtitle]="selectedFacture() ? selectedFacture()!.tiersNom + ' · ' + selectedFacture()!.reference : ''"
      (closed)="closeReglement()"
    >
      @if (selectedFacture(); as facture) {
        <form [formGroup]="reglementForm" (ngSubmit)="submitReglement()" class="space-y-4 pb-2" novalidate>
          <div class="rounded-xl bg-[#FFF4E6] p-3.5 text-xs text-[#14305C]">
            <div class="flex items-center justify-between gap-2">
              <span class="font-medium text-[#14305C]/75">Reste à payer</span>
              <span class="text-sm font-extrabold tabular-nums text-[#C2410C]">
                {{ formatAmount(facture.resteAPayer) }}
              </span>
            </div>
          </div>

          <div>
            <label for="reg-montant" class="mb-1.5 block text-xs font-semibold text-[#14305C]">
              Montant du règlement (FCFA entier)
            </label>
            <div class="relative">
              <input
                id="reg-montant"
                type="text"
                inputmode="numeric"
                formControlName="montantFcfa"
                placeholder="Ex. 10000"
                class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-4 py-3.5 pr-16 text-lg font-bold text-[#14305C] tabular-nums focus:border-[#FF7900] focus:bg-white focus:outline-none"
              />
              <span class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#14305C]/60">
                FCFA
              </span>
            </div>

            <div class="mt-2 flex gap-2">
              <button
                type="button"
                (click)="fillRatio(0.5)"
                class="min-h-[34px] rounded-lg bg-[#FFF4E6] px-3 text-xs font-semibold text-[#14305C] transition-colors hover:bg-[#14305C]/10"
              >
                50 %
              </button>
              <button
                type="button"
                (click)="fillRatio(1)"
                class="min-h-[34px] rounded-lg bg-[#FFF4E6] px-3 text-xs font-semibold text-[#14305C] transition-colors hover:bg-[#14305C]/10"
              >
                Tout solder
              </button>
            </div>
          </div>

          @if (reglementError()) {
            <div
              role="alert"
              class="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
            >
              {{ reglementError() }}
            </div>
          }

          <p class="text-[11px] leading-relaxed text-[#1F2937]/65">
            Ce règlement est déclaratif : aucun prélèvement ni virement automatique n'est déclenché.
          </p>

          <div class="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              (click)="closeReglement()"
              class="min-h-[46px] rounded-xl bg-[#FFF4E6] px-4 text-sm font-bold text-[#14305C] transition-colors hover:bg-[#14305C]/10"
            >
              Annuler
            </button>
            <button
              type="submit"
              [disabled]="submitting()"
              class="min-h-[46px] rounded-xl bg-[#FF7900] px-4 text-sm font-bold text-white transition-colors hover:bg-[#E56C00] disabled:opacity-60"
            >
              {{ submitting() ? 'Envoi…' : 'Valider' }}
            </button>
          </div>
        </form>
      }
    </app-bottom-sheet>

    <app-bottom-sheet
      [open]="newTiersOpen()"
      title="Nouveau Client / Fournisseur"
      subtitle="Ajouter un tiers à votre carnet"
      (closed)="closeNewTiers()"
    >
      <form [formGroup]="tiersForm" (ngSubmit)="submitNewTiers()" class="space-y-4 pb-2" novalidate>
        @if (tiersLimitError()) {
          <div
            role="alert"
            class="rounded-xl border border-[#FF7900]/40 bg-[#FFF4E6] p-3.5 text-xs text-[#14305C]"
          >
            <p class="font-bold text-[#C2410C]">Limite de l'offre gratuite atteinte</p>
            <p class="mt-1 leading-relaxed text-[#14305C]/85">
              {{ tiersLimitError() }}
            </p>
          </div>
        }

        <div>
          <span class="mb-1.5 block text-xs font-semibold text-[#14305C]">Type de tiers</span>
          <div class="grid grid-cols-2 gap-1.5 rounded-xl bg-[#FFF4E6] p-1">
            <button
              type="button"
              (click)="tiersForm.controls.type.setValue('CLIENT')"
              class="min-h-[42px] rounded-lg px-3 text-sm font-semibold transition-all duration-150 whitespace-nowrap"
              [class]="
                tiersForm.controls.type.value === 'CLIENT'
                  ? 'bg-[#14305C] text-white shadow-sm'
                  : 'text-[#14305C]/70 hover:text-[#14305C]'
              "
            >
              Client
            </button>
            <button
              type="button"
              (click)="tiersForm.controls.type.setValue('FOURNISSEUR')"
              class="min-h-[42px] rounded-lg px-3 text-sm font-semibold transition-all duration-150 whitespace-nowrap"
              [class]="
                tiersForm.controls.type.value === 'FOURNISSEUR'
                  ? 'bg-[#14305C] text-white shadow-sm'
                  : 'text-[#14305C]/70 hover:text-[#14305C]'
              "
            >
              Fournisseur
            </button>
          </div>
        </div>

        <div>
          <label for="tiers-nom" class="mb-1.5 block text-xs font-semibold text-[#14305C]">
            Nom complet ou entreprise
          </label>
          <input
            id="tiers-nom"
            type="text"
            formControlName="nom"
            placeholder="Ex. Fatimata Kaboré"
            class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-4 py-3 text-sm text-[#1F2937] placeholder:text-[#1F2937]/35 focus:border-[#FF7900] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label for="tiers-tel" class="mb-1.5 block text-xs font-semibold text-[#14305C]">
            Numéro de téléphone
          </label>
          <input
            id="tiers-tel"
            type="tel"
            formControlName="telephone"
            placeholder="+226 70 00 00 01"
            class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-4 py-3 text-sm text-[#1F2937] tabular-nums placeholder:text-[#1F2937]/35 focus:border-[#FF7900] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <span class="mb-1.5 block text-xs font-semibold text-[#14305C]">Formule</span>
          <div class="grid grid-cols-3 gap-1.5">
            @for (formule of formules; track formule.value) {
              <button
                type="button"
                (click)="tiersForm.controls.formule.setValue(formule.value)"
                class="min-h-[38px] rounded-xl px-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap"
                [class]="
                  tiersForm.controls.formule.value === formule.value
                    ? 'bg-[#1D4E9E] text-white shadow-sm'
                    : 'bg-[#FFF4E6] text-[#14305C] hover:bg-[#14305C]/10'
                "
              >
                {{ formule.label }}
              </button>
            }
          </div>
        </div>

        @if (tiersError()) {
          <div
            role="alert"
            class="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
          >
            {{ tiersError() }}
          </div>
        }

        <div class="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            (click)="closeNewTiers()"
            class="min-h-[46px] rounded-xl bg-[#FFF4E6] px-4 text-sm font-bold text-[#14305C]"
          >
            Annuler
          </button>
          <button
            type="submit"
            [disabled]="savingTiers()"
            class="min-h-[46px] rounded-xl bg-[#FF7900] px-4 text-sm font-bold text-white hover:bg-[#E56C00] disabled:opacity-60"
          >
            {{ savingTiers() ? 'Envoi…' : 'Enregistrer' }}
          </button>
        </div>
      </form>
    </app-bottom-sheet>

    <app-bottom-sheet
      [open]="newFactureOpen()"
      title="Nouvelle Facture"
      subtitle="Émettre une facture pour un client"
      (closed)="closeNewFacture()"
    >
      <form [formGroup]="factureForm" (ngSubmit)="submitNewFacture()" class="space-y-4 pb-2" novalidate>
        @if (loadingClients()) {
          <div class="rounded-xl bg-[#FFF4E6]/60 px-4 py-3 text-xs font-medium text-[#14305C]">
            Chargement de vos clients…
          </div>
        } @else if (clientsError()) {
          <div
            role="alert"
            class="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
          >
            {{ clientsError() }}
          </div>
        } @else if (clients().length === 0) {
          <div class="rounded-xl bg-[#FFF4E6] p-3.5 text-xs text-[#14305C]">
            <p class="font-bold">Aucun client enregistré</p>
            <p class="mt-1 leading-relaxed text-[#14305C]/75">
              Créez d'abord un client pour pouvoir lui associer une facture.
            </p>
            <button
              type="button"
              (click)="switchToNewClient()"
              class="mt-2.5 min-h-[38px] rounded-xl bg-[#14305C] px-3.5 text-xs font-bold text-white hover:bg-[#1D4E9E]"
            >
              + Nouveau Client
            </button>
          </div>
        } @else {
          <div>
            <label for="fac-client" class="mb-1.5 block text-xs font-semibold text-[#14305C]">
              Client
            </label>
            <select
              id="fac-client"
              formControlName="tiersId"
              class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-4 py-3 text-sm font-medium text-[#1F2937] focus:border-[#FF7900] focus:bg-white focus:outline-none"
            >
              @for (client of clients(); track client.id) {
                <option [value]="client.id">{{ client.nom }}</option>
              }
            </select>
          </div>
        }

        <div>
          <label for="fac-ref" class="mb-1.5 block text-xs font-semibold text-[#14305C]">
            Référence
          </label>
          <input
            id="fac-ref"
            type="text"
            formControlName="reference"
            placeholder="Ex. FAC-2026-001"
            class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-4 py-3 text-sm text-[#1F2937] placeholder:text-[#1F2937]/35 focus:border-[#FF7900] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label for="fac-echeance" class="mb-1.5 block text-xs font-semibold text-[#14305C]">
            Date d'échéance
          </label>
          <input
            id="fac-echeance"
            type="date"
            formControlName="echeance"
            class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-4 py-3 text-sm text-[#1F2937] tabular-nums focus:border-[#FF7900] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label for="fac-montant" class="mb-1.5 block text-xs font-semibold text-[#14305C]">
            Montant total (FCFA entier)
          </label>
          <div class="relative">
            <input
              id="fac-montant"
              type="text"
              inputmode="numeric"
              formControlName="montantTotal"
              placeholder="Ex. 50000"
              class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-4 py-3.5 pr-16 text-lg font-bold text-[#14305C] tabular-nums focus:border-[#FF7900] focus:bg-white focus:outline-none"
            />
            <span class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#14305C]/60">
              FCFA
            </span>
          </div>
          @if (previewFactureAmount() > 0) {
            <p class="mt-1 text-xs font-medium text-[#1D4E9E] tabular-nums">
              Montant : {{ formatAmount(previewFactureAmount()) }}
            </p>
          }
        </div>

        @if (factureError()) {
          <div
            role="alert"
            class="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
          >
            {{ factureError() }}
          </div>
        }

        <div class="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            (click)="closeNewFacture()"
            class="min-h-[46px] rounded-xl bg-[#FFF4E6] px-4 text-sm font-bold text-[#14305C]"
          >
            Annuler
          </button>
          <button
            type="submit"
            [disabled]="savingFacture() || clients().length === 0"
            class="min-h-[46px] rounded-xl bg-[#FF7900] px-4 text-sm font-bold text-white hover:bg-[#E56C00] disabled:opacity-60"
          >
            {{ savingFacture() ? 'Envoi…' : 'Créer' }}
          </button>
        </div>
      </form>
    </app-bottom-sheet>
  `,
})
export class TiersPage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(NoodoApi);
  private readonly network = inject(NetworkQueue);
  private readonly toast = inject(Toast);

  readonly formules = FORMULES_TIERS;

  readonly factures = signal<Facture[]>([]);
  readonly loading = signal<boolean>(false);
  readonly errorMessage = signal<string>('');
  readonly selectedFacture = signal<Facture | null>(null);
  readonly submitting = signal<boolean>(false);
  readonly reglementError = signal<string>('');

  readonly newTiersOpen = signal<boolean>(false);
  readonly savingTiers = signal<boolean>(false);
  readonly tiersError = signal<string>('');
  readonly tiersLimitError = signal<string>('');
  readonly tiersLimitBanner = signal<boolean>(false);

  readonly newFactureOpen = signal<boolean>(false);
  readonly clients = signal<Tiers[]>([]);
  readonly loadingClients = signal<boolean>(false);
  readonly clientsError = signal<string>('');
  readonly savingFacture = signal<boolean>(false);
  readonly factureError = signal<string>('');
  readonly factureAmountText = signal<string>('');

  readonly Boolean = Boolean;

  readonly totalResteAPayer = computed(() =>
    this.factures().reduce((sum, f) => sum + Math.max(0, Math.trunc(f.resteAPayer || 0)), 0),
  );
  readonly openCount = computed(
    () => this.factures().filter((f) => f.resteAPayer > 0).length,
  );
  readonly previewFactureAmount = computed(() => toIntFcfa(this.factureAmountText()));

  readonly reglementForm = this.fb.nonNullable.group({
    montantFcfa: ['', [Validators.required]],
  });

  readonly tiersForm = this.fb.nonNullable.group({
    type: ['CLIENT' as TiersType, [Validators.required]],
    nom: ['', [Validators.required, Validators.minLength(2)]],
    telephone: ['', [Validators.required]],
    formule: ['SUR_PLACE' as TiersFormule, [Validators.required]],
  });

  readonly factureForm = this.fb.nonNullable.group({
    tiersId: ['', [Validators.required]],
    reference: ['', [Validators.required]],
    echeance: ['', [Validators.required]],
    montantTotal: ['', [Validators.required]],
  });

  constructor() {
    this.factureForm.controls.montantTotal.valueChanges.subscribe((val) => {
      this.factureAmountText.set(val);
    });

    effect(() => {
      const _syncVersion = this.network.syncVersion();
      if (_syncVersion >= 0) {
        void this.loadFactures();
      }
    });
  }

  openNewTiers(defaultType: TiersType = 'CLIENT'): void {
    this.tiersError.set('');
    this.tiersLimitError.set('');
    this.tiersForm.reset({
      type: defaultType,
      nom: '',
      telephone: '',
      formule: 'SUR_PLACE',
    });
    this.newTiersOpen.set(true);
  }

  closeNewTiers(): void {
    this.newTiersOpen.set(false);
    this.tiersError.set('');
    this.tiersLimitError.set('');
  }

  async submitNewTiers(): Promise<void> {
    this.tiersError.set('');
    this.tiersLimitError.set('');

    if (!this.network.isOnline()) {
      this.tiersError.set(
        "L'ajout d'un client ou fournisseur nécessite une connexion active. Passez en ligne pour continuer.",
      );
      return;
    }

    const type = this.tiersForm.controls.type.value;
    const nom = this.tiersForm.controls.nom.value.trim();
    const telephone = this.tiersForm.controls.telephone.value.trim();
    const formule = this.tiersForm.controls.formule.value;

    if (nom.length < 2) {
      this.tiersError.set('Saisissez un nom d’au moins 2 caractères.');
      return;
    }
    if (!telephone) {
      this.tiersError.set('Veuillez renseigner un numéro de téléphone.');
      return;
    }

    this.savingTiers.set(true);
    try {
      await firstValueFrom(this.api.createTiers({type, nom, telephone, formule}));
      this.toast.success(
        type === 'CLIENT'
          ? `Client « ${nom} » enregistré.`
          : `Fournisseur « ${nom} » enregistré.`,
      );
      this.closeNewTiers();
      if (type === 'CLIENT') {
        void this.loadClients();
      }
    } catch (err) {
      if (err instanceof HttpErrorResponse && err.status === 403) {
        const msg = extractApiError(
          err,
          "L'offre gratuite est limitée à 5 clients. Passez à une offre supérieure pour en créer davantage.",
        );
        this.tiersLimitError.set(msg);
        this.tiersLimitBanner.set(true);
      } else {
        this.tiersError.set(
          extractApiError(err, "Impossible d'enregistrer ce tiers."),
        );
      }
    } finally {
      this.savingTiers.set(false);
    }
  }

  openNewFacture(): void {
    this.factureError.set('');
    this.clientsError.set('');
    this.factureAmountText.set('');
    this.factureForm.reset({
      tiersId: '',
      reference: '',
      echeance: this.defaultDueDateIso(),
      montantTotal: '',
    });
    this.newFactureOpen.set(true);
    void this.loadClients();
  }

  closeNewFacture(): void {
    this.newFactureOpen.set(false);
    this.factureError.set('');
    this.clientsError.set('');
  }

  switchToNewClient(): void {
    this.closeNewFacture();
    this.openNewTiers('CLIENT');
  }

  async loadClients(): Promise<void> {
    this.loadingClients.set(true);
    this.clientsError.set('');
    try {
      const data = await firstValueFrom(this.api.getTiers('CLIENT'));
      const list = Array.isArray(data) ? data : [];
      this.clients.set(list);
      if (list.length > 0 && !this.factureForm.controls.tiersId.value) {
        this.factureForm.controls.tiersId.setValue(String(list[0].id));
      }
    } catch (err) {
      this.clientsError.set(
        extractApiError(err, 'Impossible de charger la liste des clients.'),
      );
    } finally {
      this.loadingClients.set(false);
    }
  }

  async submitNewFacture(): Promise<void> {
    this.factureError.set('');

    if (!this.network.isOnline()) {
      this.factureError.set(
        'La création d’une facture nécessite une connexion active. Passez en ligne pour continuer.',
      );
      return;
    }

    const rawTiersId = this.factureForm.controls.tiersId.value.trim();
    const reference = this.factureForm.controls.reference.value.trim();
    const echeance = this.factureForm.controls.echeance.value.trim();
    const montantTotal = toIntFcfa(this.factureForm.controls.montantTotal.value);

    if (!rawTiersId) {
      this.factureError.set('Veuillez sélectionner un client.');
      return;
    }
    if (!reference) {
      this.factureError.set('Veuillez saisir une référence de facture.');
      return;
    }
    if (!echeance) {
      this.factureError.set("Veuillez sélectionner une date d'échéance.");
      return;
    }
    if (montantTotal <= 0) {
      this.factureError.set('Saisissez un montant entier supérieur à 0 FCFA.');
      return;
    }

    const tiersId = /^\d+$/.test(rawTiersId) ? Number(rawTiersId) : rawTiersId;

    this.savingFacture.set(true);
    try {
      await firstValueFrom(
        this.api.createFacture({
          tiersId,
          reference,
          echeance,
          montantTotal,
        }),
      );
      this.toast.success(`Facture ${reference} créée.`);
      this.closeNewFacture();
      await this.loadFactures();
    } catch (err) {
      this.factureError.set(
        extractApiError(err, 'Impossible de créer cette facture.'),
      );
    } finally {
      this.savingFacture.set(false);
    }
  }

  private defaultDueDateIso(): string {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  async loadFactures(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set('');
    try {
      const data = await firstValueFrom(this.api.getFactures());
      this.factures.set(Array.isArray(data) ? data : []);
    } catch (err) {
      this.errorMessage.set(
        extractApiError(err, 'Impossible de charger les factures.'),
      );
    } finally {
      this.loading.set(false);
    }
  }

  openReglement(facture: Facture): void {
    this.selectedFacture.set(facture);
    this.reglementError.set('');
    this.reglementForm.reset({
      montantFcfa: String(Math.trunc(facture.resteAPayer)),
    });
  }

  closeReglement(): void {
    this.selectedFacture.set(null);
    this.reglementError.set('');
  }

  fillRatio(ratio: number): void {
    const facture = this.selectedFacture();
    if (!facture) {
      return;
    }
    const target = Math.max(1, Math.round(facture.resteAPayer * ratio));
    this.reglementForm.controls.montantFcfa.setValue(String(Math.min(target, Math.trunc(facture.resteAPayer))));
  }

  async submitReglement(): Promise<void> {
    const facture = this.selectedFacture();
    if (!facture) {
      return;
    }
    this.reglementError.set('');

    if (!this.network.isOnline()) {
      this.reglementError.set(
        'Le règlement de facture nécessite une connexion active. Passez en ligne pour continuer.',
      );
      return;
    }

    const montantFcfa = toIntFcfa(this.reglementForm.controls.montantFcfa.value);
    if (montantFcfa <= 0) {
      this.reglementError.set('Saisissez un montant entier supérieur à 0 FCFA.');
      return;
    }
    if (montantFcfa > Math.trunc(facture.resteAPayer)) {
      this.reglementError.set(
        `Le montant ne peut pas dépasser le reste à payer (${formatFcfa(facture.resteAPayer)}).`,
      );
      return;
    }

    this.submitting.set(true);
    try {
      await firstValueFrom(this.api.enregistrerReglement(facture.id, {montantFcfa}));
      this.toast.success(`Règlement de ${formatFcfa(montantFcfa)} enregistré.`);
      this.closeReglement();
      await this.loadFactures();
    } catch (err) {
      this.reglementError.set(
        extractApiError(err, "Impossible d'enregistrer ce règlement."),
      );
    } finally {
      this.submitting.set(false);
    }
  }

  progressPercent(facture: Facture): number {
    if (!facture.montantTotal || facture.montantTotal <= 0) {
      return 0;
    }
    return clampPercent((facture.montantPaye / facture.montantTotal) * 100);
  }

  statusColorClass(facture: Facture): string {
    const u = String(facture.statut ?? '').toUpperCase();
    if (facture.resteAPayer <= 0 || ['PAYEE', 'SOLDEE', 'REGLEE'].includes(u)) {
      return 'text-[#15803D]';
    }
    if (['EN_RETARD', 'ECHUE'].includes(u)) {
      return 'text-[#B91C1C]';
    }
    if (['PARTIELLE', 'PARTIELLEMENT_PAYEE'].includes(u)) {
      return 'text-[#C2410C]';
    }
    return 'text-[#1D4E9E]';
  }

  formatAmount(val: number): string {
    return formatFcfa(val);
  }

  formatDate(dateStr: string): string {
    return formatDateFr(dateStr);
  }

  formatStatut(statut: string): string {
    return formatStatutLabel(statut);
  }
}
