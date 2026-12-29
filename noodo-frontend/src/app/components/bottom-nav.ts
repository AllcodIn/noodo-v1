import {ChangeDetectionStrategy, Component} from '@angular/core';
import {RouterLink, RouterLinkActive} from '@angular/router';

@Component({
  selector: 'app-bottom-nav',
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav
      aria-label="Navigation principale"
      class="fixed bottom-0 left-1/2 z-30 w-full max-w-[420px] -translate-x-1/2 border-t border-[#14305C]/10 bg-white/95 backdrop-blur-md pb-safe shadow-[0_-4px_20px_rgba(20,48,92,0.06)]"
    >
      <div class="grid h-[64px] grid-cols-4 items-center px-1">
        <a
          routerLink="/accueil"
          routerLinkActive="text-[#FF7900]"
          #accueilActive="routerLinkActive"
          class="flex h-full min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl text-[#14305C]/60 transition-colors hover:text-[#14305C]"
        >
          <svg
            class="h-[22px] w-[22px]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            [attr.stroke-width]="accueilActive.isActive ? 2.4 : 1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M3 10.5L12 3l9 7.5" />
            <path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-5.5a1.5 1.5 0 0 1 3 0V21H18a1 1 0 0 0 1-1V9.5" />
          </svg>
          <span
            class="text-[11px] leading-none tracking-tight whitespace-nowrap"
            [class.font-bold]="accueilActive.isActive"
            [class.font-medium]="!accueilActive.isActive"
          >
            Accueil
          </span>
        </a>

        <a
          routerLink="/journal"
          routerLinkActive="text-[#FF7900]"
          #journalActive="routerLinkActive"
          class="flex h-full min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl text-[#14305C]/60 transition-colors hover:text-[#14305C]"
        >
          <svg
            class="h-[22px] w-[22px]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            [attr.stroke-width]="journalActive.isActive ? 2.4 : 1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
            <line x1="8" y1="8" x2="15" y2="8" />
            <line x1="8" y1="12" x2="15" y2="12" />
            <line x1="8" y1="16" x2="12" y2="16" />
          </svg>
          <span
            class="text-[11px] leading-none tracking-tight whitespace-nowrap"
            [class.font-bold]="journalActive.isActive"
            [class.font-medium]="!journalActive.isActive"
          >
            Journal
          </span>
        </a>

        <a
          routerLink="/tiers"
          routerLinkActive="text-[#FF7900]"
          #tiersActive="routerLinkActive"
          class="flex h-full min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl text-[#14305C]/60 transition-colors hover:text-[#14305C]"
        >
          <svg
            class="h-[22px] w-[22px]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            [attr.stroke-width]="tiersActive.isActive ? 2.4 : 1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16l3-2 3 2 3-2 3 2 3-2 1 1V8l-6-6Z" />
            <path d="M14 2v6h6" />
            <line x1="8" y1="13" x2="16" y2="13" />
          </svg>
          <span
            class="text-[11px] leading-none tracking-tight whitespace-nowrap"
            [class.font-bold]="tiersActive.isActive"
            [class.font-medium]="!tiersActive.isActive"
          >
            Tiers
          </span>
        </a>

        <a
          routerLink="/noeuds"
          routerLinkActive="text-[#FF7900]"
          #noeudsActive="routerLinkActive"
          class="flex h-full min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl text-[#14305C]/60 transition-colors hover:text-[#14305C]"
        >
          <svg
            class="h-[22px] w-[22px]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            [attr.stroke-width]="noeudsActive.isActive ? 2.4 : 1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v10" />
            <path d="M9.5 10c0-1.1 1.1-2 2.5-2s2.5.9 2.5 2c0 1.2-1 1.7-2.5 2s-2.5.8-2.5 2c0 1.1 1.1 2 2.5 2s2.5-.9 2.5-2" />
          </svg>
          <span
            class="text-[11px] leading-none tracking-tight whitespace-nowrap"
            [class.font-bold]="noeudsActive.isActive"
            [class.font-medium]="!noeudsActive.isActive"
          >
            Nœuds
          </span>
        </a>
      </div>
    </nav>
  `,
})
export class BottomNav {}
