import {HttpClient} from '@angular/common/http';
import {inject, Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {
  AuthResponse,
  ContrepassationPayload,
  CreateBudgetPayload,
  CreateFacturePayload,
  CreateNoeudPayload,
  CreateOperationPayload,
  CreateTiersPayload,
  DashboardResponse,
  Facture,
  LoginPayload,
  Noeud,
  Operation,
  Periode,
  RegisterPayload,
  ReglementPayload,
  Tiers,
  TiersType,
  VersementPayload,
} from '../models/noodo.models';
import {API_BASE_URL} from './api.interceptor';

@Injectable({providedIn: 'root'})
export class NoodoApi {
  private readonly http = inject(HttpClient);

  login(payload: LoginPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_BASE_URL}/auth/login`, payload);
  }

  register(payload: RegisterPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_BASE_URL}/auth/register`, payload);
  }

  getDashboard(periode: Periode): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(`${API_BASE_URL}/dashboard`, {
      params: {periode},
    });
  }

  createBudget(payload: CreateBudgetPayload): Observable<unknown> {
    return this.http.post<unknown>(`${API_BASE_URL}/budgets`, payload);
  }

  getOperations(): Observable<Operation[]> {
    return this.http.get<Operation[]>(`${API_BASE_URL}/operations`);
  }

  createOperation(payload: CreateOperationPayload): Observable<Operation> {
    return this.http.post<Operation>(`${API_BASE_URL}/operations`, payload);
  }

  contrepasserOperation(
    id: number | string,
    payload: ContrepassationPayload,
  ): Observable<Operation> {
    return this.http.post<Operation>(
      `${API_BASE_URL}/operations/${id}/contrepasser`,
      payload,
    );
  }

  getTiers(type?: TiersType): Observable<Tiers[]> {
    if (type) {
      return this.http.get<Tiers[]>(`${API_BASE_URL}/tiers`, {
        params: {type},
      });
    }
    return this.http.get<Tiers[]>(`${API_BASE_URL}/tiers`);
  }

  createTiers(payload: CreateTiersPayload): Observable<Tiers> {
    return this.http.post<Tiers>(`${API_BASE_URL}/tiers`, payload);
  }

  getFactures(): Observable<Facture[]> {
    return this.http.get<Facture[]>(`${API_BASE_URL}/factures`);
  }

  createFacture(payload: CreateFacturePayload): Observable<Facture> {
    return this.http.post<Facture>(`${API_BASE_URL}/factures`, payload);
  }

  enregistrerReglement(
    id: number | string,
    payload: ReglementPayload,
  ): Observable<Facture> {
    return this.http.post<Facture>(
      `${API_BASE_URL}/factures/${id}/reglements`,
      payload,
    );
  }

  getNoeuds(): Observable<Noeud[]> {
    return this.http.get<Noeud[]>(`${API_BASE_URL}/noeuds`);
  }

  createNoeud(payload: CreateNoeudPayload): Observable<Noeud> {
    return this.http.post<Noeud>(`${API_BASE_URL}/noeuds`, payload);
  }

  verserNoeud(
    id: number | string,
    payload: VersementPayload,
  ): Observable<Noeud> {
    return this.http.post<Noeud>(`${API_BASE_URL}/noeuds/${id}/versements`, payload);
  }
}
