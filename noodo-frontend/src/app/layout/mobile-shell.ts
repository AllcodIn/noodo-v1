import {ChangeDetectionStrategy, Component} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {AppHeader} from '../components/app-header';
import {BottomNav} from '../components/bottom-nav';

@Component({
  selector: 'app-mobile-shell',
  imports: [RouterOutlet, AppHeader, BottomNav],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-dvh flex-col bg-[#FFF4E6]">
      <app-header />
      <main class="flex-1 px-4 pb-[88px] pt-4">
        <router-outlet />
      </main>
      <app-bottom-nav />
    </div>
  `,
})
export class MobileShell {}
