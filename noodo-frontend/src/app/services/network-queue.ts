import {isPlatformBrowser} from '@angular/common';
import {computed, inject, Injectable, PLATFORM_ID, signal} from '@angular/core';
import {firstValueFrom} from 'rxjs';
import {CreateOperationPayload, QueuedOperation} from '../models/noodo.models';
import {NoodoApi} from './noodo-api';
import {Toast} from './toast';
import {extractApiError} from '../utils/format';

const QUEUE_KEY = 'noodo_offline_queue';
const ONLINE_MODE_KEY = 'noodo_is_online_mode';

@Injectable({providedIn: 'root'})
export class NetworkQueue {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly api = inject(NoodoApi);
  private readonly toast = inject(Toast);

  readonly isOnline = signal<boolean>(this.readOnlineMode());
  readonly queue = signal<QueuedOperation[]>(this.readQueue());
  readonly isSyncing = signal<boolean>(false);
  readonly syncVersion = signal<number>(0);

  readonly pendingCount = computed(() => this.queue().length);

  toggleOnlineMode(): void {
    const nextOnline = !this.isOnline();
    this.isOnline.set(nextOnline);
    this.saveOnlineMode(nextOnline);

    if (!nextOnline) {
      this.toast.warning('Mode hors ligne activé. Vos saisies seront mises en attente.');
      return;
    }

    if (this.queue().length > 0) {
      void this.syncPendingOperations();
    } else {
      this.toast.success('Connexion rétablie.');
      this.syncVersion.update((v) => v + 1);
    }
  }

  enqueue(payload: CreateOperationPayload): void {
    const item: QueuedOperation = {
      ...payload,
      queuedAt: new Date().toISOString(),
    };
    const next = [item, ...this.queue()];
    this.queue.set(next);
    this.saveQueue(next);
  }

  removeFromQueue(uuidClient: string): void {
    const next = this.queue().filter((item) => item.uuidClient !== uuidClient);
    this.queue.set(next);
    this.saveQueue(next);
  }

  async syncPendingOperations(): Promise<{synced: number; failed: number}> {
    const items = [...this.queue()].reverse();
    if (items.length === 0 || this.isSyncing()) {
      return {synced: 0, failed: 0};
    }

    this.isSyncing.set(true);
    let synced = 0;
    let failed = 0;
    const remaining: QueuedOperation[] = [];
    let lastError = '';

    for (const item of items) {
      const payload: CreateOperationPayload = {
        uuidClient: item.uuidClient,
        sens: item.sens,
        montantFcfa: item.montantFcfa,
        libelle: item.libelle,
        categorie: item.categorie,
        moyenPaiement: item.moyenPaiement,
      };
      try {
        await firstValueFrom(this.api.createOperation(payload));
        synced += 1;
      } catch (err) {
        failed += 1;
        lastError = extractApiError(err, 'Erreur lors de la synchronisation.');
        remaining.unshift(item);
      }
    }

    this.queue.set(remaining);
    this.saveQueue(remaining);
    this.isSyncing.set(false);

    if (synced > 0) {
      this.syncVersion.update((v) => v + 1);
    }

    if (synced > 0 && failed === 0) {
      this.toast.success(
        synced === 1
          ? '1 opération hors ligne synchronisée avec succès.'
          : `${synced} opérations hors ligne synchronisées.`,
      );
    } else if (synced > 0 && failed > 0) {
      this.toast.warning(
        `${synced} synchronisée(s), ${failed} en attente. ${lastError}`,
      );
    } else if (failed > 0) {
      this.toast.error(`Synchronisation impossible : ${lastError}`);
    }

    return {synced, failed};
  }

  private readOnlineMode(): boolean {
    if (!this.isBrowser) {
      return true;
    }
    try {
      const raw = localStorage.getItem(ONLINE_MODE_KEY);
      if (raw === null) {
        return true;
      }
      return raw === 'true';
    } catch {
      return true;
    }
  }

  private saveOnlineMode(value: boolean): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      localStorage.setItem(ONLINE_MODE_KEY, String(value));
    } catch {
      // Ignore storage errors
    }
  }

  private readQueue(): QueuedOperation[] {
    if (!this.isBrowser) {
      return [];
    }
    try {
      const raw = localStorage.getItem(QUEUE_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as QueuedOperation[]) : [];
    } catch {
      return [];
    }
  }

  private saveQueue(items: QueuedOperation[]): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }
}
