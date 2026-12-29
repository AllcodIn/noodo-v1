import {ChangeDetectionStrategy, Component, inject, signal} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {firstValueFrom} from 'rxjs';
import {AuthStore} from '../services/auth';
import {NoodoApi} from '../services/noodo-api';
import {Toast} from '../services/toast';
import {extractApiError} from '../utils/format';

type AuthTab = 'login' | 'register';

@Component({
  selector: 'app-auth',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen items-center justify-center bg-[#FFF4E6] px-4 py-8">
      <div class="w-full max-w-[388px]">
        <div class="overflow-hidden rounded-2xl bg-white shadow-[0_14px_36px_rgba(20,48,92,0.1)]">
          <section class="relative overflow-hidden bg-[#14305C] px-6 py-6 text-white">
            <svg
              class="pointer-events-none absolute -right-10 -top-10 h-36 w-36 opacity-15"
              viewBox="0 0 180 180"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="90" cy="90" r="80" stroke="#FF7900" stroke-width="2" />
              <circle cx="90" cy="90" r="56" stroke="#FFF4E6" stroke-width="1.5" />
              <circle cx="90" cy="90" r="32" stroke="#FF7900" stroke-width="1.5" />
            </svg>

            <div class="relative z-10 flex items-center gap-3">
              <svg
                width="42"
                height="42"
                viewBox="0 0 32 32"
                fill="none"
                aria-hidden="true"
                class="shrink-0 shadow-sm rounded-xl"
              >
                <rect width="32" height="32" rx="9" fill="#FF7900" />
                <path
                  d="M9.5 22V10L16.5 18.5V10M16.5 22L22.5 14"
                  stroke="#FFFFFF"
                  stroke-width="2.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <circle cx="22.5" cy="10.5" r="2.2" fill="#FFF4E6" />
              </svg>
              <div>
                <h1 class="text-[24px] font-extrabold leading-none tracking-tight text-white">
                  NOODO
                </h1>
                <p class="mt-1 text-xs font-medium text-white/75">Burkina Faso · FCFA</p>
              </div>
            </div>

            <p class="relative z-10 mt-4 text-[15px] font-semibold leading-snug text-white/95">
              Pilotez vos recettes, dépenses et objectifs en toute simplicité.
            </p>
          </section>

          <section class="p-5">
            <div class="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-[#FFF4E6] p-1">
              <button
                type="button"
                (click)="switchTab('login')"
                class="min-h-[42px] rounded-lg px-3 text-sm font-semibold transition-all duration-150 whitespace-nowrap"
                [class]="
                  activeTab() === 'login'
                    ? 'bg-[#14305C] text-white shadow-sm'
                    : 'text-[#14305C]/70 hover:text-[#14305C]'
                "
              >
                Connexion
              </button>
              <button
                type="button"
                (click)="switchTab('register')"
                class="min-h-[42px] rounded-lg px-3 text-sm font-semibold transition-all duration-150 whitespace-nowrap"
                [class]="
                  activeTab() === 'register'
                    ? 'bg-[#14305C] text-white shadow-sm'
                    : 'text-[#14305C]/70 hover:text-[#14305C]'
                "
              >
                Inscription
              </button>
            </div>

            @if (activeTab() === 'login') {
              <form
                [formGroup]="loginForm"
                (ngSubmit)="submitLogin()"
                class="space-y-4 animate-fade-in"
                novalidate
              >
                <div>
                  <label
                    for="login-telephone"
                    class="mb-1.5 block text-xs font-semibold text-[#14305C]"
                  >
                    Numéro de téléphone
                  </label>
                  <input
                    id="login-telephone"
                    type="tel"
                    formControlName="telephone"
                    autocomplete="tel"
                    placeholder="+226 70 00 00 01"
                    class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-4 py-3 text-sm font-medium text-[#1F2937] tabular-nums placeholder:text-[#1F2937]/35 focus:border-[#FF7900] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    for="login-password"
                    class="mb-1.5 block text-xs font-semibold text-[#14305C]"
                  >
                    Mot de passe
                  </label>
                  <div class="relative">
                    <input
                      id="login-password"
                      [type]="showPassword() ? 'text' : 'password'"
                      formControlName="motDePasse"
                      autocomplete="current-password"
                      placeholder="••••••••"
                      class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-4 py-3 pr-12 text-sm font-medium text-[#1F2937] placeholder:text-[#1F2937]/35 focus:border-[#FF7900] focus:bg-white focus:outline-none"
                    />
                  <button
                    type="button"
                    (click)="showPassword.set(!showPassword())"
                    [attr.aria-label]="showPassword() ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
                    class="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[#14305C]/60 transition-colors hover:text-[#14305C]"
                  >
                    @if (showPassword()) {
                      <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    } @else {
                      <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    }
                  </button>
                </div>
              </div>

              @if (errorMessage()) {
                <div
                  role="alert"
                  class="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-red-800"
                >
                  {{ errorMessage() }}
                </div>
              }

              <button
                type="submit"
                [disabled]="loading()"
                class="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7900] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all duration-150 hover:bg-[#E56C00] active:scale-[0.99] disabled:opacity-60"
              >
                @if (loading()) {
                  <svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.5" stroke-opacity="0.3" />
                    <path d="M12 3a9 9 0 0 1 9 9" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
                  </svg>
                  <span>Connexion en cours…</span>
                } @else {
                  <span>Se connecter</span>
                }
              </button>
            </form>
          } @else {
            <form
              [formGroup]="registerForm"
              (ngSubmit)="submitRegister()"
              class="space-y-3.5 animate-fade-in"
              novalidate
            >
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label
                    for="reg-prenom"
                    class="mb-1.5 block text-xs font-semibold text-[#14305C]"
                  >
                    Prénom
                  </label>
                  <input
                    id="reg-prenom"
                    type="text"
                    formControlName="prenom"
                    autocomplete="given-name"
                    placeholder="Aminata"
                    class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-3.5 py-3 text-sm text-[#1F2937] placeholder:text-[#1F2937]/35 focus:border-[#FF7900] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    for="reg-nom"
                    class="mb-1.5 block text-xs font-semibold text-[#14305C]"
                  >
                    Nom
                  </label>
                  <input
                    id="reg-nom"
                    type="text"
                    formControlName="nom"
                    autocomplete="family-name"
                    placeholder="Ouédraogo"
                    class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-3.5 py-3 text-sm text-[#1F2937] placeholder:text-[#1F2937]/35 focus:border-[#FF7900] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  for="reg-telephone"
                  class="mb-1.5 block text-xs font-semibold text-[#14305C]"
                >
                  Numéro de téléphone
                </label>
                <input
                  id="reg-telephone"
                  type="tel"
                  formControlName="telephone"
                  autocomplete="tel"
                  placeholder="+22670000000"
                  class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-4 py-3 text-sm text-[#1F2937] tabular-nums placeholder:text-[#1F2937]/35 focus:border-[#FF7900] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  for="reg-password"
                  class="mb-1.5 block text-xs font-semibold text-[#14305C]"
                >
                  Mot de passe
                </label>
                <input
                  id="reg-password"
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="motDePasse"
                  autocomplete="new-password"
                  placeholder="Minimum 6 caractères"
                  class="w-full rounded-xl border border-[#14305C]/15 bg-[#FFF4E6]/35 px-4 py-3 text-sm text-[#1F2937] placeholder:text-[#1F2937]/35 focus:border-[#FF7900] focus:bg-white focus:outline-none"
                />
              </div>

              @if (errorMessage()) {
                <div
                  role="alert"
                  class="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-red-800"
                >
                  {{ errorMessage() }}
                </div>
              }

              <button
                type="submit"
                [disabled]="loading()"
                class="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF7900] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all duration-150 hover:bg-[#E56C00] active:scale-[0.99] disabled:opacity-60"
              >
                @if (loading()) {
                  <svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.5" stroke-opacity="0.3" />
                    <path d="M12 3a9 9 0 0 1 9 9" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
                  </svg>
                  <span>Création du compte…</span>
                } @else {
                  <span>Créer mon compte</span>
                }
              </button>
            </form>
          }
          </section>
        </div>

        <p class="mt-4 px-2 text-center text-[11px] leading-relaxed text-[#14305C]/65">
          Application déclarative de suivi de trésorerie en FCFA. Aucun paiement réel ni prélèvement bancaire n’est effectué.
        </p>
      </div>
    </div>
  `,
})
export class AuthPage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(NoodoApi);
  private readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly toast = inject(Toast);

  readonly activeTab = signal<AuthTab>('login');
  readonly loading = signal<boolean>(false);
  readonly errorMessage = signal<string>('');
  readonly showPassword = signal<boolean>(false);

  readonly loginForm = this.fb.nonNullable.group({
    telephone: ['', [Validators.required]],
    motDePasse: ['', [Validators.required]],
  });

  readonly registerForm = this.fb.nonNullable.group({
    prenom: ['', [Validators.required]],
    nom: ['', [Validators.required]],
    telephone: ['', [Validators.required]],
    motDePasse: ['', [Validators.required, Validators.minLength(6)]],
  });

  switchTab(tab: AuthTab): void {
    this.activeTab.set(tab);
    this.errorMessage.set('');
  }

  async submitLogin(): Promise<void> {
    this.errorMessage.set('');
    const telephone = this.loginForm.controls.telephone.value.trim();
    const motDePasse = this.loginForm.controls.motDePasse.value;

    if (!telephone || !motDePasse) {
      this.errorMessage.set('Veuillez renseigner votre numéro et votre mot de passe.');
      return;
    }

    this.loading.set(true);
    try {
      const response = await firstValueFrom(
        this.api.login({telephone, motDePasse}),
      );
      this.authStore.setSession(response);
      this.toast.success(`Bienvenue ${this.authStore.displayName()} !`);
      void this.router.navigate(['/accueil']);
    } catch (err) {
      this.errorMessage.set(
        extractApiError(err, 'Connexion impossible. Vérifiez vos identifiants.'),
      );
    } finally {
      this.loading.set(false);
    }
  }

  async submitRegister(): Promise<void> {
    this.errorMessage.set('');
    const prenom = this.registerForm.controls.prenom.value.trim();
    const nom = this.registerForm.controls.nom.value.trim();
    const telephone = this.registerForm.controls.telephone.value.trim();
    const motDePasse = this.registerForm.controls.motDePasse.value;

    if (!prenom || !nom || !telephone) {
      this.errorMessage.set('Veuillez remplir tous les champs requis.');
      return;
    }
    if (motDePasse.length < 6) {
      this.errorMessage.set('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    this.loading.set(true);
    try {
      const response = await firstValueFrom(
        this.api.register({nom, prenom, telephone, motDePasse}),
      );
      if (response && response.token) {
        this.authStore.setSession(response);
        this.toast.success('Compte créé avec succès !');
        void this.router.navigate(['/accueil']);
      } else {
        this.toast.success('Compte créé. Vous pouvez vous connecter.');
        this.loginForm.patchValue({telephone, motDePasse});
        this.switchTab('login');
      }
    } catch (err) {
      this.errorMessage.set(
        extractApiError(err, "Impossible de créer le compte pour le moment."),
      );
    } finally {
      this.loading.set(false);
    }
  }
}
