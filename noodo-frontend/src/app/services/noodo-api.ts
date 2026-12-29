import {HttpClient} from '@angular/common/http';
import {inject, Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {
  AuthResponse,
  ContrepassationPayload,
  CreateNoeudPayload,
  CreateOperationPayload,
  DashboardResponse,
  Facture,
  LoginPayload,
  Noeud,
  Operation,
  Periode,
  RegisterPayload,
  ReglementPayload,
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

  getFactures(): Observable<Facture[]> {
    return this.http.get<Facture[]>(`${API_BASE_URL}/factures`);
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
