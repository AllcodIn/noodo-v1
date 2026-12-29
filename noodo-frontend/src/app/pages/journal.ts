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
import {OperationFormSheet} from '../components/operation-form-sheet';
import {Operation, SensOperation} from '../models/noodo.models';
import {NetworkQueue} from '../services/network-queue';
import {NoodoApi} from '../services/noodo-api';
import {Toast} from '../services/toast';
import {
  extractApiError,
  formatFcfa,
  formatShortDateFr,
  formatStatutLabel,
  toIntFcfa,
} from '../utils/format';

type FilterSens = 'TOUT' | 'RECU' | 'PAYE';

@Component({
  selector: 'app-journal',
  imports: [ReactiveFormsModule, BottomSheet, OperationFormSheet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4 animate-fade-in">
      <section class="flex items-center justify-between gap-3">
        <div>
          <p class="text-xs font-medium text-[#14305C]/65">Écritures déclaratives</p>
          <h1 class="text-xl font-extrabold text-[#14305C]">Journal</h1>
        </div>
        <button
          type="button"
          (click)="openNewSheet('RECU')"
          class="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#FF7900] px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#E56C00] active:scale-95 whitespace-nowrap"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>Saisir</span>
        </button>
      </section>

      <div class="grid grid-cols-3 gap-1 rounded-xl bg-white p-1 shadow-sm">
        <button
          type="button"
          (click)="filter.set('TOUT')"
          class="min-h-[38px] rounded-lg px-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap"
          [class]="
            filter() === 'TOUT'
              ? 'bg-[#14305C] text-white shadow-sm'
              : 'text-[#14305C]/70 hover:text-[#14305C]'
          "
        >
          Tout
        </button>
        <button
          type="button"
          (click)="filter.set('RECU')"
          class="min-h-[38px] rounded-lg px-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap"
          [class]="
            filter() === 'RECU'
              ? 'bg-[#1D4E9E] text-white shadow-sm'
              : 'text-[#14305C]/70 hover:text-[#14305C]'
          "
        >
          J'ai reçu
        </button>
        <button
          type="button"
          (click)="filter.set('PAYE')"
          class="min-h-[38px] rounded-lg px-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap"
          [class]="
            filter() === 'PAYE'
              ? 'bg-[#FF7900] text-white shadow-sm'
              : 'text-[#14305C]/70 hover:text-[#14305C]'
          "
        >
          J'ai payé
        </button>
      </div>

      @if (filteredQueued().length > 0) {
        <section class="space-y-2">
          <div class="flex items-center justify-between px-0.5">
            <h2 class="text-xs font-bold text-[#C2410C]">
              En attente de synchronisation ({{ filteredQueued().length }})
            </h2>
            @if (network.isOnline()) {
              <button
                type="button"
                (click)="syncNow()"
                [disabled]="network.isSyncing()"
                class="text-xs font-bold text-[#FF7900] hover:underline disabled:opacity-50"
              >
                Synchroniser
              </button>
            }
          </div>

          <div class="space-y-2">
            @for (item of filteredQueued(); track item.uuidClient) {
              <article class="rounded-2xl border border-[#FF7900]/30 bg-white p-4 shadow-sm">
                <div class="flex items-start justify-between gap-3">
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-sm font-bold text-[#14305C]">{{ item.libelle }}</p>
                    <p class="mt-0.5 text-xs text-[#1F2937]/65">
                      {{ item.categorie }} · {{ item.moyenPaiement }} · En attente
                    </p>
                  </div>
                  <p
                    class="shrink-0 text-sm font-extrabold tabular-nums"
                    [class]="item.sens === 'RECU' ? 'text-[#15803D]' : 'text-[#C2410C]'"
                  >
                    {{ item.sens === 'RECU' ? '+' : '−' }}{{ formatAmount(item.montantFcfa) }}
                  </p>
                </div>
              </article>
            }
          </div>
        </section>
      }

      @if (errorMessage() && operations().length === 0) {
        <section class="rounded-2xl bg-white p-5 text-center shadow-sm">
          <h2 class="text-sm font-bold text-[#14305C]">Journal indisponible</h2>
          <p class="mt-1.5 text-xs leading-relaxed text-[#1F2937]/75">{{ errorMessage() }}</p>
          <button
            type="button"
            (click)="loadOperations()"
            class="mt-4 min-h-[42px] rounded-xl bg-[#14305C] px-5 text-xs font-bold text-white transition-colors hover:bg-[#1D4E9E]"
          >
            Réessayer
          </button>
        </section>
      } @else if (loading() && operations().length === 0) {
        <div class="space-y-2.5">
          @for (skeleton of [1, 2, 3, 4]; track skeleton) {
            <div class="rounded-2xl bg-white p-4 shadow-sm">
              <div class="flex items-center justify-between gap-3">
                <div class="space-y-2 flex-1">
                  <div class="h-4 w-3/4 animate-pulse rounded bg-[#14305C]/10"></div>
                  <div class="h-3 w-1/2 animate-pulse rounded bg-[#14305C]/10"></div>
                </div>
                <div class="h-4 w-20 animate-pulse rounded bg-[#14305C]/10"></div>
              </div>
            </div>
          }
        </div>
      } @else if (filteredOperations().length === 0) {
        <section class="rounded-2xl bg-white p-6 text-center shadow-sm">
          <p class="text-sm font-bold text-[#14305C]">Aucune opération trouvée</p>
          <p class="mt-1 text-xs leading-relaxed text-[#1F2937]/70">
            Ajoutez une entrée « J'ai reçu » ou une dépense « J'ai payé » pour démarrer votre suivi.
          </p>
          <div class="mt-4 flex justify-center gap-2">
            <button
              type="button"
              (click)="openNewSheet('RECU')"
              class="min-h-[40px] rounded-xl bg-[#1D4E9E] px-4 text-xs font-bold text-white"
            >
              + J'ai reçu
            </button>
            <button
              type="button"
              (click)="openNewSheet('PAYE')"
              class="min-h-[40px] rounded-xl bg-[#FF7900] px-4 text-xs font-bold text-white"
            >
              − J'ai payé
            </button>
          </div>
        </section>
      } @else {
        <section class="space-y-2.5">
          @for (op of filteredOperations(); track op.id) {
            <article
              class="rounded-2xl bg-white p-4 shadow-sm transition-all duration-150"
              [class.opacity-70]="!isConfirmed(op)"
            >
              <div class="flex items-start justify-between gap-3">
                <div class="flex min-w-0 flex-1 items-start gap-3">
                  <div
                    class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                    [class]="
                      op.sens === 'RECU'
                        ? 'bg-emerald-50 text-[#15803D]'
                        : 'bg-[#FFF4E6] text-[#FF7900]'
                    "
                    aria-hidden="true"
                  >
                    @if (op.sens === 'RECU') {
                      <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="7" y1="17" x2="17" y2="7" />
                        <polyline points="7 7 17 7 17 17" />
                      </svg>
                    } @else {
                      <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="17" y1="7" x2="7" y2="17" />
                        <polyline points="17 17 7 17 7 7" />
                      </svg>
                    }
                  </div>
                  <div class="min-w-0 flex-1">
                    <p
                      class="truncate text-sm font-bold text-[#14305C]"
                      [class.line-through]="isReversed(op)"
                    >
                      {{ op.libelle }}
                    </p>
                    <p class="mt-0.5 text-xs text-[#1F2937]/65">
                      {{ op.categorie }} · {{ op.moyenPaiement }}
                      @if (operationDate(op)) {
                        <span> · {{ operationDate(op) }}</span>
                      }
                    </p>
                    <p
                      class="mt-1 text-[11px] font-semibold"
                      [class]="isReversed(op) ? 'text-[#1F2937]/50' : 'text-[#1D4E9E]'"
                    >
                      {{ formatStatut(op.statut) }}
                      @if (op.sens === 'RECU') {
                        <span> · J'ai reçu</span>
                      } @else {
                        <span> · J'ai payé</span>
                      }
                    </p>
                  </div>
                </div>

                <div class="shrink-0 text-right">
                  <p
                    class="text-sm font-extrabold tabular-nums"
                    [class]="
                      isReversed(op)
                        ? 'text-[#1F2937]/45 line-through'
                        : op.sens === 'RECU'
                          ? 'text-[#15803D]'
                          : 'text-[#C2410C]'
                    "
                  >
                    {{ op.sens === 'RECU' ? '+' : '−' }}{{ formatAmount(op.montantFcfa) }}
                  </p>
                  @if (isConfirmed(op)) {
                    <button
                      type="button"
                      (click)="openContrepassation(op)"
                      class="mt-1.5 inline-flex min-h-[32px] items-center rounded-lg px-2 py-1 text-[11px] font-bold text-[#1D4E9E] transition-colors hover:bg-[#1D4E9E]/8"
                    >
                      Corriger
                    </button>
                  }
                </div>
              </div>
            </article>
          }
        </section>
      }
    </div>

    <app-operation-form-sheet
      [open]="newSheetOpen()"
      [defaultSens]="newSheetSens()"
      (closed)="newSheetOpen.set(false)"
      (saved)="onNewSaved($event)"
    />

    <app-bottom-sheet
      [open]="Boolean(selectedOperation())"
      title="Contrepassation"
      subtitle="Correction traçable sans suppression"
      (closed)="closeContrepassation()"
    >
      @if (selectedOperation(); as op) {
        <form [formGroup]="contreForm" (ngSubmit)="submitContrepassation()" class="space-y-4 pb-2" novalidate>
          <div class="rounded-xl bg-[#FFF4E6] p-3.5 text-xs leading-relaxed text-[#14305C]">
            <p class="font-bold">Opération d'origine conservée</p>
            <p class="mt-1">
              {{ op.libelle }} — <span class="tabular-nums font-bold">{{ formatAmount(op.montantFcfa) }}</span>
            </p>
            <p class="mt-1.5 text-[#14305C]/75">
              Une opération confirmée n'est jamais supprimée. La contrepassation crée une écriture inverse et enregistre votre nouvelle saisie ci-dessous.
            </p>
          </div>

          <div>
            <label for="cp-montant" class="mb-1.5 block text-xs font-semibold text-[#14305C]">
              Nouveau montant (FCFA entier)
            </label>
            <div class="relative">
              <input
                id="cp-montant"
                type="text"
                inputmode="numeric"
                formControlName="nouveauMontantFcfa"
                placeholder="Ex. 12500"
                class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-4 py-3.5 pr-16 text-lg font-bold text-[#14305C] tabular-nums focus:border-[#FF7900] focus:bg-white focus:outline-none"
              />
              <span class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#14305C]/60">
                FCFA
              </span>
            </div>
          </div>

          <div>
            <label for="cp-libelle" class="mb-1.5 block text-xs font-semibold text-[#14305C]">
              Nouveau libellé
            </label>
            <input
              id="cp-libelle"
              type="text"
              formControlName="nouveauLibelle"
              placeholder="Libellé corrigé"
              class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-4 py-3 text-sm text-[#1F2937] focus:border-[#FF7900] focus:bg-white focus:outline-none"
            />
          </div>

          @if (contreError()) {
            <div
              role="alert"
              class="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
            >
              {{ contreError() }}
            </div>
          }

          <div class="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              (click)="closeContrepassation()"
              class="min-h-[46px] rounded-xl bg-[#FFF4E6] px-4 text-sm font-bold text-[#14305C] transition-colors hover:bg-[#14305C]/10"
            >
              Annuler
            </button>
            <button
              type="submit"
              [disabled]="contreSubmitting()"
              class="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#14305C] px-4 text-sm font-bold text-white transition-colors hover:bg-[#1D4E9E] disabled:opacity-60"
            >
              @if (contreSubmitting()) {
                <span>Envoi…</span>
              } @else {
                <span>Contrepasser</span>
              }
            </button>
          </div>
        </form>
      }
    </app-bottom-sheet>
  `,
})
export class JournalPage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(NoodoApi);
  readonly network = inject(NetworkQueue);
  private readonly toast = inject(Toast);

  readonly operations = signal<Operation[]>([]);
  readonly loading = signal<boolean>(false);
  readonly errorMessage = signal<string>('');
  readonly filter = signal<FilterSens>('TOUT');

  readonly newSheetOpen = signal<boolean>(false);
  readonly newSheetSens = signal<SensOperation>('RECU');

  readonly selectedOperation = signal<Operation | null>(null);
  readonly contreSubmitting = signal<boolean>(false);
  readonly contreError = signal<string>('');

  readonly Boolean = Boolean;

  readonly filteredOperations = computed(() => {
    const f = this.filter();
    const list = this.operations();
    if (f === 'TOUT') {
      return list;
    }
    return list.filter((op) => op.sens === f);
  });

  readonly filteredQueued = computed(() => {
    const f = this.filter();
    const list = this.network.queue();
    if (f === 'TOUT') {
      return list;
    }
    return list.filter((op) => op.sens === f);
  });

  readonly contreForm = this.fb.nonNullable.group({
    nouveauMontantFcfa: ['', [Validators.required]],
    nouveauLibelle: ['', [Validators.required, Validators.minLength(2)]],
  });

  constructor() {
    effect(() => {
      const _syncVersion = this.network.syncVersion();
      if (_syncVersion >= 0) {
        void this.loadOperations();
      }
    });
  }

  openNewSheet(sens: SensOperation): void {
    this.newSheetSens.set(sens);
    this.newSheetOpen.set(true);
  }

  onNewSaved(result: 'synced' | 'queued'): void {
    if (result === 'synced') {
      void this.loadOperations();
    }
  }

  async syncNow(): Promise<void> {
    await this.network.syncPendingOperations();
    void this.loadOperations();
  }

  async loadOperations(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set('');
    try {
      const data = await firstValueFrom(this.api.getOperations());
      this.operations.set(Array.isArray(data) ? data : []);
    } catch (err) {
      this.errorMessage.set(
        extractApiError(err, 'Impossible de charger les opérations.'),
      );
    } finally {
      this.loading.set(false);
    }
  }

  openContrepassation(op: Operation): void {
    this.selectedOperation.set(op);
    this.contreError.set('');
    this.contreForm.reset({
      nouveauMontantFcfa: String(Math.trunc(op.montantFcfa)),
      nouveauLibelle: op.libelle,
    });
  }

  closeContrepassation(): void {
    this.selectedOperation.set(null);
    this.contreError.set('');
  }

  async submitContrepassation(): Promise<void> {
    const op = this.selectedOperation();
    if (!op) {
      return;
    }
    this.contreError.set('');

    if (!this.network.isOnline()) {
      this.contreError.set(
        'La contrepassation nécessite une connexion active. Passez en ligne pour continuer.',
      );
      return;
    }

    const nouveauMontantFcfa = toIntFcfa(
      this.contreForm.controls.nouveauMontantFcfa.value,
    );
    const nouveauLibelle = this.contreForm.controls.nouveauLibelle.value.trim();

    if (nouveauMontantFcfa <= 0) {
      this.contreError.set('Saisissez un montant entier supérieur à 0 FCFA.');
      return;
    }
    if (nouveauLibelle.length < 2) {
      this.contreError.set('Saisissez un libellé corrigé valide.');
      return;
    }

    this.contreSubmitting.set(true);
    try {
      await firstValueFrom(
        this.api.contrepasserOperation(op.id, {
          nouveauMontantFcfa,
          nouveauLibelle,
        }),
      );
      this.toast.success('Contrepassation effectuée avec succès.');
      this.closeContrepassation();
      await this.loadOperations();
    } catch (err) {
      this.contreError.set(
        extractApiError(err, 'Impossible de contrepasser cette opération.'),
      );
    } finally {
      this.contreSubmitting.set(false);
    }
  }

  isConfirmed(op: Operation): boolean {
    return String(op.statut ?? '').toUpperCase() === 'CONFIRME';
  }

  isReversed(op: Operation): boolean {
    const u = String(op.statut ?? '').toUpperCase();
    return ['CONTREPASSE', 'CONTREPASSEE', 'ANNULE', 'ANNULEE'].includes(u);
  }

  operationDate(op: Operation): string {
    return formatShortDateFr(op.dateOperation || op.creeLe || op.createdAt);
  }

  formatAmount(val: number): string {
    return formatFcfa(val);
  }

  formatStatut(statut: string): string {
    return formatStatutLabel(statut);
  }
}
