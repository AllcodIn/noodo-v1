import {ChangeDetectionStrategy, Component, computed, inject} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {NavigationEnd, Router, RouterLink} from '@angular/router';
import {filter, map, startWith} from 'rxjs';
import {AuthStore} from '../services/auth';
import {NetworkQueue} from '../services/network-queue';
import {Toast} from '../services/toast';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="sticky top-0 z-30 flex h-[60px] items-center justify-between bg-[#14305C] px-4 text-white shadow-sm"
    >
      <div class="flex items-center gap-1.5 whitespace-nowrap shrink-0">
        @if (isSecondaryPage()) {
          <button
            type="button"
            (click)="goBack()"
            aria-label="Retour à l'accueil"
            title="Retour à l'accueil"
            class="-ml-1.5 flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 active:scale-95"
          >
            <svg
              class="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.4"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>
        }

        <a
          routerLink="/accueil"
          class="flex items-center gap-2 whitespace-nowrap shrink-0"
          aria-label="NOODO Accueil"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            class="shrink-0"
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
          <span class="text-[19px] font-extrabold tracking-tight text-white">NOODO</span>
        </a>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <button
          type="button"
          (click)="toggleNetwork()"
          [attr.aria-pressed]="!network.isOnline()"
          class="flex min-h-[36px] items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 active:scale-95"
          [class]="
            network.isSyncing()
              ? 'bg-[#1D4E9E] text-white'
              : network.isOnline()
                ? 'bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-400/40'
                : 'bg-[#FF7900] text-white'
          "
        >
          @if (network.isSyncing()) {
            <svg class="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.5" stroke-opacity="0.3" />
              <path d="M12 3a9 9 0 0 1 9 9" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
            </svg>
            <span>Synchro…</span>
          } @else if (network.isOnline()) {
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12.55a11 11 0 0 1 14.08 0" />
              <path d="M1.42 9a16 16 0 0 1 21.16 0" />
              <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
              <circle cx="12" cy="20" r="1" fill="currentColor" />
            </svg>
            <span>En ligne</span>
          } @else {
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="2" y1="2" x2="22" y2="22" />
              <path d="M8.5 16.5a5 5 0 0 1 7 0" />
              <path d="M2 8.82a15 15 0 0 1 4.17-2.65" />
              <path d="M10.66 5c4.01-.36 8.14.9 11.34 3.76" />
              <path d="M16.85 11.25a10 10 0 0 1 2.22 1.68" />
              <path d="M5 12.86a10 10 0 0 1 5.17-2.69" />
              <circle cx="12" cy="20" r="1" fill="currentColor" />
            </svg>
            <span>Hors ligne</span>
          }
          @if (network.pendingCount() > 0 && !network.isSyncing()) {
            <span class="ml-0.5 tabular-nums font-bold">({{ network.pendingCount() }})</span>
          }
        </button>

        <button
          type="button"
          (click)="logout()"
          aria-label="Se déconnecter"
          title="Se déconnecter"
          class="flex h-10 w-10 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white active:scale-95"
        >
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
      </div>
    </header>
  `,
})
export class AppHeader {
  readonly network = inject(NetworkQueue);
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly toast = inject(Toast);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url),
    ),
    {initialValue: this.router.url},
  );

  readonly isSecondaryPage = computed(() => {
    const url = this.currentUrl().split('?')[0].split('#')[0];
    return url !== '/accueil' && url !== '/' && url !== '';
  });

  goBack(): void {
    void this.router.navigate(['/accueil']);
  }

  toggleNetwork(): void {
    this.network.toggleOnlineMode();
  }

  logout(): void {
    this.auth.clearSession();
    this.toast.info('Vous êtes déconnectée.');
    void this.router.navigate(['/auth']);
  }
}
