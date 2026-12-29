import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {firstValueFrom} from 'rxjs';
import {
  CATEGORIES_PAYE,
  CATEGORIES_RECU,
  CreateOperationPayload,
  MOYENS_PAIEMENT,
  SensOperation,
} from '../models/noodo.models';
import {NetworkQueue} from '../services/network-queue';
import {NoodoApi} from '../services/noodo-api';
import {Toast} from '../services/toast';
import {extractApiError, formatFcfa, generateUuid, toIntFcfa} from '../utils/format';
import {BottomSheet} from './bottom-sheet';

@Component({
  selector: 'app-operation-form-sheet',
  imports: [ReactiveFormsModule, BottomSheet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-bottom-sheet
      [open]="open()"
      [title]="selectedSens() === 'RECU' ? 'Nouvelle entrée' : 'Nouvelle dépense'"
      [subtitle]="
        network.isOnline()
          ? 'Enregistrement direct sur votre journal'
          : 'Mode hors ligne : mise en file d’attente locale'
      "
      (closed)="closed.emit()"
    >
      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4 pb-2" novalidate>
        <div class="grid grid-cols-2 gap-1.5 rounded-xl bg-[#FFF4E6] p-1">
          <button
            type="button"
            (click)="setSens('RECU')"
            class="min-h-[42px] rounded-lg px-3 text-sm font-semibold transition-all duration-150 whitespace-nowrap"
            [class]="
              selectedSens() === 'RECU'
                ? 'bg-[#14305C] text-white shadow-sm'
                : 'text-[#14305C]/70 hover:text-[#14305C]'
            "
          >
            J'ai reçu
          </button>
          <button
            type="button"
            (click)="setSens('PAYE')"
            class="min-h-[42px] rounded-lg px-3 text-sm font-semibold transition-all duration-150 whitespace-nowrap"
            [class]="
              selectedSens() === 'PAYE'
                ? 'bg-[#FF7900] text-white shadow-sm'
                : 'text-[#14305C]/70 hover:text-[#14305C]'
            "
          >
            J'ai payé
          </button>
        </div>

        <div>
          <label for="op-montant" class="mb-1.5 block text-xs font-semibold text-[#14305C]">
            Montant (en FCFA, entier sans décimale)
          </label>
          <div class="relative">
            <input
              id="op-montant"
              type="text"
              inputmode="numeric"
              formControlName="montantFcfa"
              placeholder="Ex. 15000"
              class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/40 px-4 py-3.5 pr-16 text-lg font-bold text-[#14305C] tabular-nums placeholder:font-normal placeholder:text-[#1F2937]/35 focus:border-[#FF7900] focus:bg-white focus:outline-none"
            />
            <span class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#14305C]/60">
              FCFA
            </span>
          </div>
          @if (previewAmount() > 0) {
            <p class="mt-1 text-xs text-[#1D4E9E] tabular-nums font-medium">
              Montant enregistré : {{ formatAmount(previewAmount()) }}
            </p>
          }
        </div>

        <div>
          <label for="op-libelle" class="mb-1.5 block text-xs font-semibold text-[#14305C]">
            Libellé simple
          </label>
          <input
            id="op-libelle"
            type="text"
            formControlName="libelle"
            placeholder="Ex. Vente pagnes wax marché"
            class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/40 px-4 py-3 text-sm text-[#1F2937] placeholder:text-[#1F2937]/35 focus:border-[#FF7900] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <span class="mb-1.5 block text-xs font-semibold text-[#14305C]">Catégorie</span>
          <div class="flex flex-wrap gap-1.5">
            @for (cat of activeCategories(); track cat) {
              <button
                type="button"
                (click)="form.controls.categorie.setValue(cat)"
                class="min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap"
                [class]="
                  form.controls.categorie.value === cat
                    ? 'bg-[#1D4E9E] text-white shadow-sm'
                    : 'bg-[#FFF4E6] text-[#14305C] hover:bg-[#14305C]/10'
                "
              >
                {{ cat }}
              </button>
            }
          </div>
        </div>

        <div>
          <label for="op-moyen" class="mb-1.5 block text-xs font-semibold text-[#14305C]">
            Moyen de paiement
          </label>
          <select
            id="op-moyen"
            formControlName="moyenPaiement"
            class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/40 px-4 py-3 text-sm font-medium text-[#1F2937] focus:border-[#FF7900] focus:bg-white focus:outline-none"
          >
            @for (moyen of moyensPaiement; track moyen) {
              <option [value]="moyen">{{ moyen }}</option>
            }
          </select>
        </div>

        @if (errorMessage()) {
          <div
            role="alert"
            class="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
          >
            {{ errorMessage() }}
          </div>
        }

        <div class="rounded-xl bg-[#FFF4E6] px-3.5 py-2.5 text-xs leading-relaxed text-[#14305C]/80">
          Saisie déclarative uniquement. Une opération confirmée ne peut jamais être supprimée ; toute erreur se corrige par contrepassation.
        </div>

        <button
          type="submit"
          [disabled]="submitting()"
          class="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7900] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all duration-150 hover:bg-[#E56C00] active:scale-[0.99] disabled:opacity-60"
        >
          @if (submitting()) {
            <svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.5" stroke-opacity="0.3" />
              <path d="M12 3a9 9 0 0 1 9 9" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
            </svg>
            <span>Enregistrement…</span>
          } @else if (!network.isOnline()) {
            <span>Mettre en file d'attente</span>
          } @else if (selectedSens() === 'RECU') {
            <span>Enregistrer « J'ai reçu »</span>
          } @else {
            <span>Enregistrer « J'ai payé »</span>
          }
        </button>
      </form>
    </app-bottom-sheet>
  `,
})
export class OperationFormSheet {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(NoodoApi);
  readonly network = inject(NetworkQueue);
  private readonly toast = inject(Toast);

  readonly open = input.required<boolean>();
  readonly defaultSens = input<SensOperation>('RECU');
  readonly closed = output<void>();
  readonly saved = output<'synced' | 'queued'>();

  readonly moyensPaiement = MOYENS_PAIEMENT;
  readonly selectedSens = signal<SensOperation>('RECU');
  readonly submitting = signal<boolean>(false);
  readonly errorMessage = signal<string>('');
  readonly amountText = signal<string>('');

  readonly activeCategories = computed(() =>
    this.selectedSens() === 'RECU' ? CATEGORIES_RECU : CATEGORIES_PAYE,
  );
  readonly previewAmount = computed(() => toIntFcfa(this.amountText()));

  readonly form = this.fb.nonNullable.group({
    montantFcfa: ['', [Validators.required]],
    libelle: ['', [Validators.required, Validators.minLength(2)]],
    categorie: [CATEGORIES_RECU[0] as string, [Validators.required]],
    moyenPaiement: [MOYENS_PAIEMENT[0] as string, [Validators.required]],
  });

  constructor() {
    this.form.controls.montantFcfa.valueChanges.subscribe((val) => {
      this.amountText.set(val);
    });

    effect(() => {
      const isOpen = this.open();
      if (isOpen) {
        const initial = this.defaultSens();
        this.selectedSens.set(initial);
        this.errorMessage.set('');
        this.amountText.set('');
        this.form.reset({
          montantFcfa: '',
          libelle: '',
          categorie: initial === 'RECU' ? CATEGORIES_RECU[0] : CATEGORIES_PAYE[0],
          moyenPaiement: MOYENS_PAIEMENT[0],
        });
      }
    });
  }

  setSens(sens: SensOperation): void {
    this.selectedSens.set(sens);
    const categories = sens === 'RECU' ? CATEGORIES_RECU : CATEGORIES_PAYE;
    if (!(categories as readonly string[]).includes(this.form.controls.categorie.value)) {
      this.form.controls.categorie.setValue(categories[0]);
    }
  }

  formatAmount(val: number): string {
    return formatFcfa(val);
  }

  async submit(): Promise<void> {
    this.errorMessage.set('');
    const montant = toIntFcfa(this.form.controls.montantFcfa.value);
    const libelle = this.form.controls.libelle.value.trim();

    if (montant <= 0) {
      this.errorMessage.set('Veuillez saisir un montant entier supérieur à 0 FCFA.');
      return;
    }
    if (libelle.length < 2) {
      this.errorMessage.set('Veuillez saisir un libellé d’au moins 2 caractères.');
      return;
    }

    const payload: CreateOperationPayload = {
      uuidClient: generateUuid(),
      sens: this.selectedSens(),
      montantFcfa: montant,
      libelle,
      categorie: this.form.controls.categorie.value,
      moyenPaiement: this.form.controls.moyenPaiement.value,
    };

    if (!this.network.isOnline()) {
      this.network.enqueue(payload);
      this.toast.warning(
        `Enregistrée hors ligne (${formatFcfa(montant)}). Sera synchronisée dès le retour en ligne.`,
      );
      this.saved.emit('queued');
      this.closed.emit();
      return;
    }

    this.submitting.set(true);
    try {
      await firstValueFrom(this.api.createOperation(payload));
      this.toast.success(
        payload.sens === 'RECU'
          ? `Entrée enregistrée : ${formatFcfa(montant)}.`
          : `Dépense enregistrée : ${formatFcfa(montant)}.`,
      );
      this.saved.emit('synced');
      this.closed.emit();
    } catch (err) {
      this.errorMessage.set(
        extractApiError(err, "Impossible d'enregistrer l'opération."),
      );
    } finally {
      this.submitting.set(false);
    }
  }
}
