import {HttpErrorResponse} from '@angular/common/http';

export function formatFcfa(value: number | null | undefined, withSign = false): string {
  const safeValue = Math.trunc(Number.isFinite(Number(value)) ? Number(value) : 0);
  const abs = Math.abs(safeValue);
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const prefix = safeValue < 0 ? '−' : withSign && safeValue > 0 ? '+' : '';
  return `${prefix}${formatted} FCFA`;
}

export function formatInteger(value: number | null | undefined): string {
  const safeValue = Math.trunc(Number.isFinite(Number(value)) ? Number(value) : 0);
  const abs = Math.abs(safeValue);
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return safeValue < 0 ? `−${formatted}` : formatted;
}

export function toIntFcfa(raw: unknown): number {
  if (typeof raw === 'number') {
    return Math.trunc(Number.isFinite(raw) ? raw : 0);
  }
  const cleaned = String(raw ?? '').replace(/[^0-9]/g, '');
  if (!cleaned) {
    return 0;
  }
  return parseInt(cleaned, 10);
}

export function formatDateFr(dateStr: string | null | undefined): string {
  if (!dateStr) {
    return '';
  }
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    return String(dateStr);
  }
  return new Intl.DateTimeFormat('fr-BF', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function formatShortDateFr(dateStr: string | null | undefined): string {
  if (!dateStr) {
    return '';
  }
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    return String(dateStr);
  }
  return new Intl.DateTimeFormat('fr-BF', {
    day: '2-digit',
    month: 'short',
  }).format(parsed);
}

export function clampPercent(value: number | null | undefined): number {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) {
    return 0;
  }
  return Math.max(0, Math.min(100, Math.round(num)));
}

export function formatStatutLabel(statut: string | null | undefined): string {
  const upper = String(statut ?? '').toUpperCase();
  switch (upper) {
    case 'CONFIRME':
    case 'CONFIRMEE':
      return 'Confirmée';
    case 'CONTREPASSE':
    case 'CONTREPASSEE':
      return 'Contrepassée';
    case 'ANNULE':
    case 'ANNULEE':
      return 'Contrepassée';
    case 'EN_ATTENTE':
      return 'En attente';
    case 'PAYEE':
    case 'SOLDEE':
    case 'REGLEE':
      return 'Soldée';
    case 'PARTIELLE':
    case 'PARTIELLEMENT_PAYEE':
      return 'Partielle';
    case 'IMPAYEE':
    case 'OUVERTE':
    case 'EMISE':
      return 'À régler';
    case 'EN_RETARD':
    case 'ECHUE':
      return 'En retard';
    default:
      return statut ? String(statut).replace(/_/g, ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase()) : '';
  }
}

export function formatNiveauAlerte(niveau: string | null | undefined): string {
  const upper = String(niveau ?? '').toUpperCase();
  switch (upper) {
    case 'CRITIQUE':
    case 'DEPASSE':
    case 'DANGER':
    case 'ROUGE':
      return 'Critique';
    case 'ALERTE':
    case 'ATTENTION':
    case 'AVERTISSEMENT':
    case 'WARNING':
    case 'ORANGE':
      return 'Attention';
    case 'OK':
    case 'INFO':
    case 'NORMAL':
    case 'VERT':
      return 'Maîtrisé';
    default:
      return niveau ? String(niveau) : 'Alerte';
  }
}

export function extractApiError(err: unknown, fallbackMessage: string): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return "Impossible de joindre le serveur (http://localhost:8080/api). Vérifiez que l'API Spring Boot est démarrée et autorise le CORS.";
    }
    const body = err.error;
    if (typeof body === 'string' && body.trim().length > 0 && body.trim().length < 220) {
      return body.trim();
    }
    if (body && typeof body === 'object') {
      const record = body as Record<string, unknown>;
      for (const key of ['message', 'error', 'detail', 'erreur']) {
        const val = record[key];
        if (typeof val === 'string' && val.trim().length > 0) {
          return val.trim();
        }
      }
    }
    if (err.status === 401) {
      return 'Identifiants incorrects ou session expirée.';
    }
    if (err.status === 403) {
      return "Action non autorisée sur votre offre actuelle.";
    }
    if (err.status === 404) {
      return 'Élément introuvable sur le serveur.';
    }
  }
  return fallbackMessage;
}

export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function sanitizeText(value: unknown): string {
  return String(value ?? '').trim();
}
