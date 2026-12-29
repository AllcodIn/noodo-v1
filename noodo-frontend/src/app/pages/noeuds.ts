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
import {Noeud} from '../models/noodo.models';
import {NetworkQueue} from '../services/network-queue';
import {NoodoApi} from '../services/noodo-api';
import {Toast} from '../services/toast';
import {
  clampPercent,
  extractApiError,
  formatFcfa,
  toIntFcfa,
} from '../utils/format';

@Component({
  selector: 'app-noeuds',
  imports: [ReactiveFormsModule, BottomSheet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4 animate-fade-in">
      <section class="flex items-center justify-between gap-3">
        <div>
          <p class="text-xs font-medium text-[#14305C]/65">Objectifs d'épargne</p>
          <h1 class="text-xl font-extrabold text-[#14305C]">Nœuds</h1>
        </div>
        <button
          type="button"
          (click)="openCreateSheet()"
          class="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#FF7900] px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#E56C00] active:scale-95 whitespace-nowrap"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>Nouveau</span>
        </button>
      </section>

      <section
        role="note"
        class="flex items-start gap-3 rounded-2xl bg-[#14305C] p-4 text-white shadow-sm"
      >
        <div class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FF7900]/20 text-[#FDBA74]" aria-hidden="true">
          <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        </div>
        <div class="min-w-0">
          <p class="text-xs font-bold text-white">Suivi déclaratif uniquement</p>
          <p class="mt-1 text-[11px] leading-relaxed text-white/80">
            NOODO n'encaisse, ne bloque et ne conserve aucun fonds. Les Nœuds vous aident à suivre manuellement l'épargne que vous mettez de côté par vos propres moyens.
          </p>
        </div>
      </section>

      @if (limitReachedBanner()) {
        <section
          role="alert"
          class="rounded-2xl border border-[#FF7900]/40 bg-white p-4 shadow-sm"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <h2 class="text-sm font-bold text-[#14305C]">
                Limite de l'offre gratuite atteinte (2 Nœuds)
              </h2>
              <p class="mt-1 text-xs leading-relaxed text-[#1F2937]/75">
                Votre formule gratuite permet de suivre jusqu'à 2 Nœuds en même temps. Passez à l'offre supérieure pour créer des objectifs supplémentaires.
              </p>
            </div>
            <button
              type="button"
              (click)="limitReachedBanner.set(false)"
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

      @if (noeuds().length > 0) {
        <section class="flex items-center justify-between px-0.5 text-xs text-[#14305C]/75">
          <span class="font-medium">
            Total épargné : <strong class="font-extrabold text-[#14305C] tabular-nums">{{ formatAmount(totalEpargne()) }}</strong>
          </span>
          <span class="tabular-nums font-semibold">
            {{ noeuds().length }} / 2 (Gratuit)
          </span>
        </section>
      }

      @if (errorMessage() && noeuds().length === 0) {
        <section class="rounded-2xl bg-white p-5 text-center shadow-sm">
          <h2 class="text-sm font-bold text-[#14305C]">Nœuds indisponibles</h2>
          <p class="mt-1.5 text-xs leading-relaxed text-[#1F2937]/75">{{ errorMessage() }}</p>
          <button
            type="button"
            (click)="loadNoeuds()"
            class="mt-4 min-h-[42px] rounded-xl bg-[#14305C] px-5 text-xs font-bold text-white transition-colors hover:bg-[#1D4E9E]"
          >
            Réessayer
          </button>
        </section>
      } @else if (loading() && noeuds().length === 0) {
        <div class="space-y-3">
          @for (skeleton of [1, 2]; track skeleton) {
            <div class="rounded-2xl bg-white p-4 shadow-sm space-y-2.5">
              <div class="h-4 w-1/2 animate-pulse rounded bg-[#14305C]/10"></div>
              <div class="h-2.5 w-full animate-pulse rounded-full bg-[#14305C]/10"></div>
              <div class="h-9 w-full animate-pulse rounded-xl bg-[#14305C]/10"></div>
            </div>
          }
        </div>
      } @else if (noeuds().length === 0) {
        <section class="rounded-2xl bg-white p-6 text-center shadow-sm">
          <p class="text-sm font-bold text-[#14305C]">Créez votre premier Nœud</p>
          <p class="mt-1 text-xs leading-relaxed text-[#1F2937]/70">
            Fixez un objectif (stock, loyer, équipement) et suivez chaque versement déclaré.
          </p>
          <button
            type="button"
            (click)="openCreateSheet()"
            class="mt-4 min-h-[42px] rounded-xl bg-[#FF7900] px-5 text-xs font-bold text-white hover:bg-[#E56C00]"
          >
            Nouveau nœud
          </button>
        </section>
      } @else {
        <section class="space-y-3">
          @for (noeud of noeuds(); track noeud.id) {
            <article class="rounded-2xl bg-white p-4 shadow-sm">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <h2 class="truncate text-base font-bold text-[#14305C]">
                    {{ noeud.nom }}
                  </h2>
                  <p class="mt-0.5 text-xs text-[#1F2937]/70 tabular-nums">
                    {{ formatAmount(noeud.montantEpargne) }} sur {{ formatAmount(noeud.objectifFcfa) }}
                  </p>
                </div>
                <span class="shrink-0 text-sm font-extrabold tabular-nums text-[#FF7900]">
                  {{ clamp(noeud.pourcentage) }} %
                </span>
              </div>

              <div class="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#FFF4E6]">
                <div
                  class="h-full rounded-full transition-all duration-300"
                  [style.width.%]="clamp(noeud.pourcentage)"
                  [class]="clamp(noeud.pourcentage) >= 100 ? 'bg-emerald-600' : 'bg-[#FF7900]'"
                ></div>
              </div>

              @if (noeud.mention) {
                <p class="mt-2.5 text-[11px] leading-relaxed text-[#14305C]/70">
                  {{ noeud.mention }}
                </p>
              }

              <button
                type="button"
                (click)="openVersement(noeud)"
                class="mt-3.5 flex min-h-[42px] w-full items-center justify-center rounded-xl bg-[#1D4E9E] px-4 text-xs font-bold text-white transition-colors hover:bg-[#14305C] active:scale-[0.99]"
              >
                Ajouter un versement
              </button>
            </article>
          }
        </section>
      }
    </div>

    <app-bottom-sheet
      [open]="createOpen()"
      title="Nouveau nœud"
      subtitle="Objectif d'épargne déclaratif"
      (closed)="closeCreateSheet()"
    >
      <form [formGroup]="createForm" (ngSubmit)="submitCreate()" class="space-y-4 pb-2" novalidate>
        @if (createLimitError()) {
          <div
            role="alert"
            class="rounded-xl border border-[#FF7900]/40 bg-[#FFF4E6] p-3.5 text-xs text-[#14305C]"
          >
            <p class="font-bold text-[#C2410C]">Limite de l'offre gratuite atteinte</p>
            <p class="mt-1 leading-relaxed text-[#14305C]/85">
              {{ createLimitError() }}
            </p>
          </div>
        }

        <div>
          <label for="nd-nom" class="mb-1.5 block text-xs font-semibold text-[#14305C]">
            Nom du nœud
          </label>
          <input
            id="nd-nom"
            type="text"
            formControlName="nom"
            placeholder="Ex. Renouvellement stock tissus"
            class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-4 py-3 text-sm text-[#1F2937] placeholder:text-[#1F2937]/35 focus:border-[#FF7900] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label for="nd-objectif" class="mb-1.5 block text-xs font-semibold text-[#14305C]">
            Objectif à atteindre (FCFA entier)
          </label>
          <div class="relative">
            <input
              id="nd-objectif"
              type="text"
              inputmode="numeric"
              formControlName="objectifFcfa"
              placeholder="Ex. 100000"
              class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-4 py-3.5 pr-16 text-lg font-bold text-[#14305C] tabular-nums focus:border-[#FF7900] focus:bg-white focus:outline-none"
            />
            <span class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#14305C]/60">
              FCFA
            </span>
          </div>
        </div>

        @if (createError()) {
          <div
            role="alert"
            class="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
          >
            {{ createError() }}
          </div>
        }

        <p class="text-[11px] leading-relaxed text-[#1F2937]/65">
          Rappel : ce nœud est un outil de suivi déclaratif. Votre argent reste dans votre caisse ou votre compte habituel.
        </p>

        <div class="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            (click)="closeCreateSheet()"
            class="min-h-[46px] rounded-xl bg-[#FFF4E6] px-4 text-sm font-bold text-[#14305C]"
          >
            Annuler
          </button>
          <button
            type="submit"
            [disabled]="creating()"
            class="min-h-[46px] rounded-xl bg-[#FF7900] px-4 text-sm font-bold text-white hover:bg-[#E56C00] disabled:opacity-60"
          >
            {{ creating() ? 'Création…' : 'Créer' }}
          </button>
        </div>
      </form>
    </app-bottom-sheet>

    <app-bottom-sheet
      [open]="Boolean(selectedNoeud())"
      title="Ajouter un versement"
      [subtitle]="selectedNoeud() ? selectedNoeud()!.nom : ''"
      (closed)="closeVersement()"
    >
      @if (selectedNoeud(); as noeud) {
        <form [formGroup]="versementForm" (ngSubmit)="submitVersement()" class="space-y-4 pb-2" novalidate>
          <div class="rounded-xl bg-[#FFF4E6] p-3.5 text-xs text-[#14305C]">
            <div class="flex items-center justify-between gap-2">
              <span class="font-medium text-[#14305C]/75">Épargne actuelle</span>
              <span class="font-bold tabular-nums">{{ formatAmount(noeud.montantEpargne) }}</span>
            </div>
            <div class="mt-1 flex items-center justify-between gap-2">
              <span class="font-medium text-[#14305C]/75">Objectif</span>
              <span class="font-bold tabular-nums">{{ formatAmount(noeud.objectifFcfa) }}</span>
            </div>
          </div>

          <div>
            <label for="vs-montant" class="mb-1.5 block text-xs font-semibold text-[#14305C]">
              Montant déclaré (FCFA entier)
            </label>
            <div class="relative">
              <input
                id="vs-montant"
                type="text"
                inputmode="numeric"
                formControlName="montantFcfa"
                placeholder="Ex. 5000"
                class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-4 py-3.5 pr-16 text-lg font-bold text-[#14305C] tabular-nums focus:border-[#FF7900] focus:bg-white focus:outline-none"
              />
              <span class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#14305C]/60">
                FCFA
              </span>
            </div>

            <div class="mt-2 flex flex-wrap gap-2">
              @for (preset of [2000, 5000, 10000, 25000]; track preset) {
                <button
                  type="button"
                  (click)="versementForm.controls.montantFcfa.setValue(String(preset))"
                  class="min-h-[34px] rounded-lg bg-[#FFF4E6] px-2.5 text-xs font-semibold tabular-nums text-[#14305C] transition-colors hover:bg-[#14305C]/10"
                >
                  {{ formatAmount(preset) }}
                </button>
              }
            </div>
          </div>

          @if (versementError()) {
            <div
              role="alert"
              class="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
            >
              {{ versementError() }}
            </div>
          }

          <div class="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              (click)="closeVersement()"
              class="min-h-[46px] rounded-xl bg-[#FFF4E6] px-4 text-sm font-bold text-[#14305C]"
            >
              Annuler
            </button>
            <button
              type="submit"
              [disabled]="versing()"
              class="min-h-[46px] rounded-xl bg-[#1D4E9E] px-4 text-sm font-bold text-white hover:bg-[#14305C] disabled:opacity-60"
            >
              {{ versing() ? 'Envoi…' : 'Enregistrer' }}
            </button>
          </div>
        </form>
      }
    </app-bottom-sheet>
  `,
})
export class NoeudsPage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(NoodoApi);
  private readonly network = inject(NetworkQueue);
  private readonly toast = inject(Toast);

  readonly noeuds = signal<Noeud[]>([]);
  readonly loading = signal<boolean>(false);
  readonly errorMessage = signal<string>('');

  readonly createOpen = signal<boolean>(false);
  readonly creating = signal<boolean>(false);
  readonly createError = signal<string>('');
  readonly createLimitError = signal<string>('');
  readonly limitReachedBanner = signal<boolean>(false);

  readonly selectedNoeud = signal<Noeud | null>(null);
  readonly versing = signal<boolean>(false);
  readonly versementError = signal<string>('');

  readonly Boolean = Boolean;
  readonly String = String;

  readonly totalEpargne = computed(() =>
    this.noeuds().reduce((sum, n) => sum + Math.max(0, Math.trunc(n.montantEpargne || 0)), 0),
  );

  readonly createForm = this.fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.minLength(2)]],
    objectifFcfa: ['', [Validators.required]],
  });

  readonly versementForm = this.fb.nonNullable.group({
    montantFcfa: ['', [Validators.required]],
  });

  constructor() {
    effect(() => {
      const _syncVersion = this.network.syncVersion();
      if (_syncVersion >= 0) {
        void this.loadNoeuds();
      }
    });
  }

  async loadNoeuds(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set('');
    try {
      const data = await firstValueFrom(this.api.getNoeuds());
      this.noeuds.set(Array.isArray(data) ? data : []);
    } catch (err) {
      this.errorMessage.set(
        extractApiError(err, 'Impossible de charger vos Nœuds.'),
      );
    } finally {
      this.loading.set(false);
    }
  }

  openCreateSheet(): void {
    this.createError.set('');
    this.createLimitError.set('');
    this.createForm.reset({nom: '', objectifFcfa: ''});
    this.createOpen.set(true);
  }

  closeCreateSheet(): void {
    this.createOpen.set(false);
    this.createError.set('');
    this.createLimitError.set('');
  }

  async submitCreate(): Promise<void> {
    this.createError.set('');
    this.createLimitError.set('');

    if (!this.network.isOnline()) {
      this.createError.set(
        'La création d’un Nœud nécessite une connexion active. Passez en ligne pour continuer.',
      );
      return;
    }

    const nom = this.createForm.controls.nom.value.trim();
    const objectifFcfa = toIntFcfa(this.createForm.controls.objectifFcfa.value);

    if (nom.length < 2) {
      this.createError.set('Saisissez un nom d’au moins 2 caractères.');
      return;
    }
    if (objectifFcfa <= 0) {
      this.createError.set('Saisissez un objectif entier supérieur à 0 FCFA.');
      return;
    }

    this.creating.set(true);
    try {
      await firstValueFrom(
        this.api.createNoeud({
          type: 'NOEUD',
          nom,
          objectifFcfa,
        }),
      );
      this.toast.success(`Nœud « ${nom} » créé.`);
      this.closeCreateSheet();
      await this.loadNoeuds();
    } catch (err) {
      if (err instanceof HttpErrorResponse && err.status === 403) {
        const msg = extractApiError(
          err,
          "L'offre gratuite est limitée à 2 Nœuds actifs. Passez à une offre supérieure pour en créer davantage.",
        );
        this.createLimitError.set(msg);
        this.limitReachedBanner.set(true);
      } else {
        this.createError.set(
          extractApiError(err, 'Impossible de créer ce Nœud.'),
        );
      }
    } finally {
      this.creating.set(false);
    }
  }

  openVersement(noeud: Noeud): void {
    this.selectedNoeud.set(noeud);
    this.versementError.set('');
    this.versementForm.reset({montantFcfa: ''});
  }

  closeVersement(): void {
    this.selectedNoeud.set(null);
    this.versementError.set('');
  }

  async submitVersement(): Promise<void> {
    const noeud = this.selectedNoeud();
    if (!noeud) {
      return;
    }
    this.versementError.set('');

    if (!this.network.isOnline()) {
      this.versementError.set(
        "L'ajout d'un versement nécessite une connexion active. Passez en ligne pour continuer.",
      );
      return;
    }

    const montantFcfa = toIntFcfa(this.versementForm.controls.montantFcfa.value);
    if (montantFcfa <= 0) {
      this.versementError.set('Saisissez un montant entier supérieur à 0 FCFA.');
      return;
    }

    this.versing.set(true);
    try {
      await firstValueFrom(this.api.verserNoeud(noeud.id, {montantFcfa}));
      this.toast.success(`Versement de ${formatFcfa(montantFcfa)} déclaré.`);
      this.closeVersement();
      await this.loadNoeuds();
    } catch (err) {
      this.versementError.set(
        extractApiError(err, "Impossible d'enregistrer ce versement."),
      );
    } finally {
      this.versing.set(false);
    }
  }

  formatAmount(val: number): string {
    return formatFcfa(val);
  }

  clamp(val: number): number {
    return clampPercent(val);
  }
}
