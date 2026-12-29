import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import {RouterLink} from '@angular/router';
import {firstValueFrom} from 'rxjs';
import {OperationFormSheet} from '../components/operation-form-sheet';
import {
  DashboardResponse,
  Periode,
  SensOperation,
} from '../models/noodo.models';
import {AuthStore} from '../services/auth';
import {NetworkQueue} from '../services/network-queue';
import {NoodoApi} from '../services/noodo-api';
import {
  clampPercent,
  extractApiError,
  formatFcfa,
  formatNiveauAlerte,
} from '../utils/format';

@Component({
  selector: 'app-accueil',
  imports: [RouterLink, OperationFormSheet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4 animate-fade-in">
      <section class="flex items-center justify-between gap-3">
        <div class="min-w-0">
          <p class="text-xs font-medium text-[#14305C]/65">Tableau de bord</p>
          <h1 class="truncate text-xl font-extrabold text-[#14305C]">
            Bonjour, {{ auth.displayName() }}
          </h1>
        </div>
        <button
          type="button"
          (click)="loadDashboard()"
          [disabled]="loading()"
          aria-label="Actualiser le tableau de bord"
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

      <div
        role="tablist"
        aria-label="Période d'analyse"
        class="grid grid-cols-3 gap-1 rounded-xl bg-white p-1 shadow-sm"
      >
        @for (p of periodes; track p.value) {
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="periode() === p.value"
            (click)="selectPeriode(p.value)"
            class="min-h-[38px] rounded-lg px-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap"
            [class]="
              periode() === p.value
                ? 'bg-[#14305C] text-white shadow-sm'
                : 'text-[#14305C]/70 hover:text-[#14305C]'
            "
          >
            {{ p.label }}
          </button>
        }
      </div>

      @if (network.pendingCount() > 0) {
        <section class="rounded-2xl border border-[#FF7900]/30 bg-white p-4 shadow-sm">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <h2 class="text-sm font-bold text-[#14305C]">
                {{ network.pendingCount() }} opération{{ network.pendingCount() > 1 ? 's' : '' }} en attente
              </h2>
              <p class="mt-0.5 text-xs leading-relaxed text-[#1F2937]/70">
                @if (network.isOnline()) {
                  Prêtes à être envoyées vers votre journal.
                } @else {
                  Stockées sur ce téléphone jusqu'au retour en ligne.
                }
              </p>
            </div>
            @if (network.isOnline()) {
              <button
                type="button"
                (click)="syncQueue()"
                [disabled]="network.isSyncing()"
                class="min-h-[38px] shrink-0 rounded-xl bg-[#FF7900] px-3 text-xs font-bold text-white transition-colors hover:bg-[#E56C00] disabled:opacity-60 whitespace-nowrap"
              >
                {{ network.isSyncing() ? 'Synchro…' : 'Synchroniser' }}
              </button>
            } @else {
              <button
                type="button"
                (click)="network.toggleOnlineMode()"
                class="min-h-[38px] shrink-0 rounded-xl bg-[#14305C] px-3 text-xs font-bold text-white transition-colors hover:bg-[#1D4E9E] whitespace-nowrap"
              >
                Passer en ligne
              </button>
            }
          </div>
        </section>
      }

      @if (errorMessage() && !dashboard()) {
        <section class="rounded-2xl bg-white p-5 shadow-sm text-center">
          <div class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-700">
            <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h2 class="text-sm font-bold text-[#14305C]">Chargement impossible</h2>
          <p class="mt-1.5 text-xs leading-relaxed text-[#1F2937]/75">
            {{ errorMessage() }}
          </p>
          <button
            type="button"
            (click)="loadDashboard()"
            class="mt-4 min-h-[42px] rounded-xl bg-[#14305C] px-5 text-xs font-bold text-white transition-colors hover:bg-[#1D4E9E]"
          >
            Réessayer
          </button>
        </section>
      } @else {
        <section
          class="relative overflow-hidden rounded-2xl bg-[#14305C] p-5 text-white shadow-[0_12px_28px_rgba(20,48,92,0.18)]"
        >
          <svg
            class="pointer-events-none absolute -right-12 -top-12 h-40 w-40 opacity-12"
            viewBox="0 0 160 160"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="80" cy="80" r="70" stroke="#FF7900" stroke-width="2" />
            <circle cx="80" cy="80" r="44" stroke="#FFF4E6" stroke-width="1.5" />
          </svg>

          <div class="relative z-10">
            <p class="text-xs font-medium text-white/75">
              Résultat net de trésorerie · {{ activePeriodeLabel() }}
            </p>
            @if (loading() && !dashboard()) {
              <div class="mt-2 h-10 w-48 animate-pulse rounded-lg bg-white/15"></div>
            } @else {
              <p
                class="mt-1.5 text-[30px] font-extrabold leading-tight tracking-tight tabular-nums text-white"
              >
                {{ formatAmount(dashboard()?.resultatNetTresorerie ?? 0) }}
              </p>
            }

            <div class="mt-5 grid grid-cols-2 gap-3 border-t border-white/12 pt-4">
              <div>
                <p class="text-[11px] font-medium text-white/70">J'ai reçu</p>
                @if (loading() && !dashboard()) {
                  <div class="mt-1.5 h-6 w-24 animate-pulse rounded bg-white/15"></div>
                } @else {
                  <p class="mt-1 text-base font-bold tabular-nums text-[#86EFAC]">
                    +{{ formatAmount(dashboard()?.totalRecu ?? 0) }}
                  </p>
                }
              </div>

              <div class="border-l border-white/12 pl-3">
                <p class="text-[11px] font-medium text-white/70">J'ai payé</p>
                @if (loading() && !dashboard()) {
                  <div class="mt-1.5 h-6 w-24 animate-pulse rounded bg-white/15"></div>
                } @else {
                  <p class="mt-1 text-base font-bold tabular-nums text-[#FDBA74]">
                    −{{ formatAmount(dashboard()?.totalPaye ?? 0) }}
                  </p>
                }
              </div>
            </div>
          </div>
        </section>

        <section class="grid grid-cols-2 gap-3">
          <button
            type="button"
            (click)="openOperationSheet('RECU')"
            class="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-[#1D4E9E] px-4 py-3 text-sm font-bold text-white shadow-sm transition-all duration-150 hover:bg-[#14305C] active:scale-[0.98]"
          >
            <svg class="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span class="whitespace-nowrap">J'ai reçu</span>
          </button>

          <button
            type="button"
            (click)="openOperationSheet('PAYE')"
            class="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-[#FF7900] px-4 py-3 text-sm font-bold text-white shadow-sm transition-all duration-150 hover:bg-[#E56C00] active:scale-[0.98]"
          >
            <svg class="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span class="whitespace-nowrap">J'ai payé</span>
          </button>
        </section>

        <section class="space-y-2.5">
          <div class="flex items-center justify-between px-0.5">
            <h2 class="text-sm font-bold text-[#14305C]">Alertes budget</h2>
            <a
              routerLink="/journal"
              class="text-xs font-semibold text-[#1D4E9E] hover:underline whitespace-nowrap"
            >
              Voir le journal
            </a>
          </div>

          @if (loading() && !dashboard()) {
            <div class="rounded-2xl bg-white p-4 shadow-sm space-y-3">
              <div class="h-4 w-36 animate-pulse rounded bg-[#14305C]/10"></div>
              <div class="h-2.5 w-full animate-pulse rounded-full bg-[#14305C]/10"></div>
            </div>
          } @else if (alertes().length === 0) {
            <div class="rounded-2xl bg-white p-4 shadow-sm">
              <p class="text-sm font-semibold text-[#14305C]">Aucune alerte budget</p>
              <p class="mt-1 text-xs leading-relaxed text-[#1F2937]/70">
                Vos dépenses restent sous les seuils d'alerte sur cette période.
              </p>
            </div>
          } @else {
            <div class="space-y-2.5">
              @for (alerte of alertes(); track alerte.categorie + alerte.niveau) {
                <article class="rounded-2xl bg-white p-4 shadow-sm">
                  <div class="flex items-baseline justify-between gap-2">
                    <h3 class="truncate text-sm font-bold text-[#14305C]">
                      {{ alerte.categorie }}
                    </h3>
                    <span
                      class="shrink-0 text-xs font-bold tabular-nums"
                      [class]="isCritical(alerte.niveau) ? 'text-[#B91C1C]' : 'text-[#C2410C]'"
                    >
                      {{ formatNiveau(alerte.niveau) }} · {{ clamp(alerte.pourcentage) }} %
                    </span>
                  </div>

                  <div class="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#FFF4E6]">
                    <div
                      class="h-full rounded-full transition-all duration-300"
                      [style.width.%]="clamp(alerte.pourcentage)"
                      [class]="
                        isCritical(alerte.niveau)
                          ? 'bg-[#DC2626]'
                          : isWarning(alerte.niveau)
                            ? 'bg-[#FF7900]'
                            : 'bg-[#1D4E9E]'
                      "
                    ></div>
                  </div>

                  @if (alerte.message) {
                    <p class="mt-2 text-xs leading-relaxed text-[#1F2937]/75">
                      {{ alerte.message }}
                    </p>
                  }
                </article>
              }
            </div>
          }
        </section>

        @if (dashboard()?.mentionLegale) {
          <section class="rounded-2xl bg-[#14305C]/5 px-4 py-3">
            <p class="text-[11px] leading-relaxed text-[#14305C]/80">
              {{ dashboard()?.mentionLegale }}
            </p>
          </section>
        }

        <section class="grid grid-cols-2 gap-3 pt-1">
          <a
            routerLink="/tiers"
            class="rounded-2xl bg-white p-4 shadow-sm transition-colors hover:bg-white/80"
          >
            <p class="text-xs font-semibold text-[#1D4E9E]">Factures tiers</p>
            <p class="mt-1 text-xs leading-snug text-[#1F2937]/70">
              Suivre les échéances et règlements
            </p>
          </a>
          <a
            routerLink="/noeuds"
            class="rounded-2xl bg-white p-4 shadow-sm transition-colors hover:bg-white/80"
          >
            <p class="text-xs font-semibold text-[#FF7900]">Nœuds d'épargne</p>
            <p class="mt-1 text-xs leading-snug text-[#1F2937]/70">
              Suivi déclaratif de vos objectifs
            </p>
          </a>
        </section>
      }
    </div>

    <app-operation-form-sheet
      [open]="sheetOpen()"
      [defaultSens]="sheetSens()"
      (closed)="sheetOpen.set(false)"
      (saved)="onOperationSaved($event)"
    />
  `,
})
export class AccueilPage {
  readonly auth = inject(AuthStore);
  readonly network = inject(NetworkQueue);
  private readonly api = inject(NoodoApi);

  readonly periodes: {value: Periode; label: string}[] = [
    {value: 'JOUR', label: 'Jour'},
    {value: 'SEMAINE', label: 'Semaine'},
    {value: 'MOIS', label: 'Mois'},
  ];

  readonly periode = signal<Periode>('MOIS');
  readonly dashboard = signal<DashboardResponse | null>(null);
  readonly loading = signal<boolean>(false);
  readonly errorMessage = signal<string>('');
  readonly sheetOpen = signal<boolean>(false);
  readonly sheetSens = signal<SensOperation>('RECU');

  readonly alertes = computed(() => this.dashboard()?.alertesBudget ?? []);
  readonly activePeriodeLabel = computed(
    () => this.periodes.find((p) => p.value === this.periode())?.label ?? 'Mois',
  );

  constructor() {
    effect(() => {
      const _syncVersion = this.network.syncVersion();
      if (_syncVersion >= 0) {
        void this.loadDashboard();
      }
    });
  }

  selectPeriode(next: Periode): void {
    if (this.periode() === next) {
      return;
    }
    this.periode.set(next);
    void this.loadDashboard();
  }

  openOperationSheet(sens: SensOperation): void {
    this.sheetSens.set(sens);
    this.sheetOpen.set(true);
  }

  onOperationSaved(result: 'synced' | 'queued'): void {
    if (result === 'synced') {
      void this.loadDashboard();
    }
  }

  async syncQueue(): Promise<void> {
    await this.network.syncPendingOperations();
    void this.loadDashboard();
  }

  async loadDashboard(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set('');
    try {
      const data = await firstValueFrom(this.api.getDashboard(this.periode()));
      this.dashboard.set(data);
    } catch (err) {
      this.errorMessage.set(
        extractApiError(err, 'Impossible de charger votre tableau de bord.'),
      );
    } finally {
      this.loading.set(false);
    }
  }

  formatAmount(val: number): string {
    return formatFcfa(val);
  }

  clamp(val: number): number {
    return clampPercent(val);
  }

  formatNiveau(niveau: string): string {
    return formatNiveauAlerte(niveau);
  }

  isCritical(niveau: string): boolean {
    const u = String(niveau ?? '').toUpperCase();
    return ['CRITIQUE', 'DEPASSE', 'DANGER', 'ROUGE'].includes(u);
  }

  isWarning(niveau: string): boolean {
    const u = String(niveau ?? '').toUpperCase();
    return ['ALERTE', 'ATTENTION', 'AVERTISSEMENT', 'WARNING', 'ORANGE'].includes(u);
  }
}
