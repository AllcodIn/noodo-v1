import {isPlatformBrowser} from '@angular/common';
import {computed, inject, Injectable, PLATFORM_ID, signal} from '@angular/core';
import {AuthResponse, Utilisateur} from '../models/noodo.models';

const TOKEN_KEY = 'noodo_jwt_token';
const USER_KEY = 'noodo_user';

@Injectable({providedIn: 'root'})
export class AuthStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly token = signal<string | null>(this.readToken());
  readonly utilisateur = signal<Utilisateur | null>(this.readUser());

  readonly isAuthenticated = computed(() => Boolean(this.token()));
  readonly displayName = computed(() => {
    const user = this.utilisateur();
    if (!user) {
      return 'Entrepreneure';
    }
    if (user.prenom && user.prenom.trim()) {
      return user.prenom.trim();
    }
    if (user.nom && user.nom.trim()) {
      return user.nom.trim();
    }
    return user.telephone?.trim() || 'Entrepreneure';
  });

  readonly fullName = computed(() => {
    const user = this.utilisateur();
    if (!user) {
      return '';
    }
    return [user.prenom, user.nom].filter((v) => Boolean(v && v.trim())).join(' ').trim();
  });

  setSession(response: AuthResponse): void {
    this.token.set(response.token);
    this.utilisateur.set(response.utilisateur ?? null);
    if (this.isBrowser) {
      try {
        localStorage.setItem(TOKEN_KEY, response.token);
        if (response.utilisateur) {
          localStorage.setItem(USER_KEY, JSON.stringify(response.utilisateur));
        }
      } catch {
        // Ignore storage quota issues
      }
    }
  }

  clearSession(): void {
    this.token.set(null);
    this.utilisateur.set(null);
    if (this.isBrowser) {
      try {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      } catch {
        // Ignore storage issues
      }
    }
  }

  private readToken(): string | null {
    if (!this.isBrowser) {
      return null;
    }
    try {
      const value = localStorage.getItem(TOKEN_KEY);
      return value && value.trim().length > 0 ? value.trim() : null;
    } catch {
      return null;
    }
  }

  private readUser(): Utilisateur | null {
    if (!this.isBrowser) {
      return null;
    }
    try {
      const raw = localStorage.getItem(USER_KEY);
      if (!raw) {
        return null;
      }
      return JSON.parse(raw) as Utilisateur;
    } catch {
      return null;
    }
  }
}
