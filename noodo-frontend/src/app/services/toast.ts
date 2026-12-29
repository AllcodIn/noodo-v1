import {Injectable, signal} from '@angular/core';
import {ToastMessage} from '../models/noodo.models';

@Injectable({providedIn: 'root'})
export class Toast {
  readonly current = signal<ToastMessage | null>(null);
  private nextId = 1;
  private timer: ReturnType<typeof setTimeout> | null = null;

  show(message: string, type: ToastMessage['type'] = 'info', durationMs = 3600): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    const id = this.nextId++;
    this.current.set({id, type, message});
    if (typeof window !== 'undefined') {
      this.timer = setTimeout(() => {
        if (this.current()?.id === id) {
          this.current.set(null);
        }
      }, durationMs);
    }
  }

  success(message: string): void {
    this.show(message, 'success', 3400);
  }

  error(message: string): void {
    this.show(message, 'error', 4800);
  }

  warning(message: string): void {
    this.show(message, 'warning', 4200);
  }

  info(message: string): void {
    this.show(message, 'info', 3400);
  }

  dismiss(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.current.set(null);
  }
}
