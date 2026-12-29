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
import {Facture} from '../models/noodo.models';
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
  `,
})
export class TiersPage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(NoodoApi);
  private readonly network = inject(NetworkQueue);
  private readonly toast = inject(Toast);

  readonly factures = signal<Facture[]>([]);
  readonly loading = signal<boolean>(false);
  readonly errorMessage = signal<string>('');
  readonly selectedFacture = signal<Facture | null>(null);
  readonly submitting = signal<boolean>(false);
  readonly reglementError = signal<string>('');

  readonly Boolean = Boolean;

  readonly totalResteAPayer = computed(() =>
    this.factures().reduce((sum, f) => sum + Math.max(0, Math.trunc(f.resteAPayer || 0)), 0),
  );
  readonly openCount = computed(
    () => this.factures().filter((f) => f.resteAPayer > 0).length,
  );

  readonly reglementForm = this.fb.nonNullable.group({
    montantFcfa: ['', [Validators.required]],
  });

  constructor() {
    effect(() => {
      const _syncVersion = this.network.syncVersion();
      if (_syncVersion >= 0) {
        void this.loadFactures();
      }
    });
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
