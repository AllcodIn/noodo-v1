import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {Toast} from '../services/toast';

@Component({
  selector: 'app-toast-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (toast.current(); as current) {
      <div
        role="status"
        aria-live="polite"
        class="animate-toast-in fixed left-1/2 top-[68px] z-[60] flex w-[calc(100%-32px)] max-w-[388px] items-start gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium shadow-lg"
        [class]="
          current.type === 'success'
            ? 'bg-[#14305C] text-white'
            : current.type === 'error'
              ? 'bg-[#991B1B] text-white'
              : current.type === 'warning'
                ? 'bg-[#FF7900] text-white'
                : 'bg-[#1D4E9E] text-white'
        "
      >
        <div class="mt-0.5 shrink-0" aria-hidden="true">
          @if (current.type === 'success') {
            <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          } @else if (current.type === 'error') {
            <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          } @else {
            <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          }
        </div>
        <span class="min-w-0 flex-1 leading-snug">{{ current.message }}</span>
        <button
          type="button"
          (click)="toast.dismiss()"
          aria-label="Fermer la notification"
          class="ml-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
        >
          <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    }
  `,
})
export class ToastBanner {
  readonly toast = inject(Toast);
}
