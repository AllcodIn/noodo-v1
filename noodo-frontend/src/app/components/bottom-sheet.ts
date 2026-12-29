import {ChangeDetectionStrategy, Component, input, output} from '@angular/core';

@Component({
  selector: 'app-bottom-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  template: `
    @if (open()) {
      <div
        class="fixed inset-0 z-50 flex items-end justify-center"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="title()"
      >
        <div
          class="animate-backdrop-in fixed inset-0 bg-[#0B1628]/60 backdrop-blur-[2px]"
          (click)="closed.emit()"
          aria-hidden="true"
        ></div>

        <div
          class="animate-sheet-in relative z-10 flex max-h-[88dvh] w-full max-w-[420px] flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl"
        >
          <div class="flex shrink-0 flex-col items-center border-b border-[#14305C]/8 px-5 pb-3 pt-2.5">
            <div class="mb-2.5 h-1.5 w-10 rounded-full bg-[#14305C]/15" aria-hidden="true"></div>
            <div class="flex w-full items-center justify-between gap-3">
              <div class="min-w-0">
                <h2 class="truncate text-lg font-bold text-[#14305C]">{{ title() }}</h2>
                @if (subtitle()) {
                  <p class="mt-0.5 text-xs text-[#1F2937]/65">{{ subtitle() }}</p>
                }
              </div>
              <button
                type="button"
                (click)="closed.emit()"
                aria-label="Fermer"
                class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFF4E6] text-[#14305C] transition-colors hover:bg-[#14305C]/10 active:scale-95"
              >
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>

          <div class="noodo-scroll overflow-y-auto px-5 py-4 pb-safe">
            <ng-content />
          </div>
        </div>
      </div>
    }
  `,
})
export class BottomSheet {
  readonly open = input.required<boolean>();
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly closed = output<void>();

  onEscape(): void {
    if (this.open()) {
      this.closed.emit();
    }
  }
}
