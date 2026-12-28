import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = 'http://localhost:8080/api';
  horsLigne = false;

  constructor(private http: HttpClient) {}

  private headers() {
    const token = localStorage.getItem('noodo_token') || '';
    return { headers: new HttpHeaders({ Authorization: `Bearer ${token}` }) };
  }

  getUser() {
    return JSON.parse(localStorage.getItem('noodo_user') || 'null');
  }

  async login(telephone: string, motDePasse: string) {
    const res: any = await firstValueFrom(this.http.post(`${this.baseUrl}/auth/login`, { telephone, motDePasse }));
    localStorage.setItem('noodo_token', res.token);
    localStorage.setItem('noodo_user', JSON.stringify(res.utilisateur));
    return res;
  }

  logout() {
    localStorage.removeItem('noodo_token');
    localStorage.removeItem('noodo_user');
  }

  getDashboard(periode = 'MOIS') {
    return firstValueFrom(this.http.get<any>(`${this.baseUrl}/dashboard?periode=${periode}`, this.headers()));
  }

  getOperations() {
    return firstValueFrom(this.http.get<any[]>(`${this.baseUrl}/operations`, this.headers()));
  }

  async addOperation(op: any) {
    op.uuidClient = crypto.randomUUID();
    if (this.horsLigne) {
      const queue = JSON.parse(localStorage.getItem('noodo_queue') || '[]');
      queue.push(op);
      localStorage.setItem('noodo_queue', JSON.stringify(queue));
      return { ...op, id: 'LOCAL', statut: 'EN_ATTENTE_SYNC' };
    }
    return firstValueFrom(this.http.post<any>(`${this.baseUrl}/operations`, op, this.headers()));
  }

  async syncQueue() {
    const queue = JSON.parse(localStorage.getItem('noodo_queue') || '[]');
    for (const op of queue) {
      await firstValueFrom(this.http.post(`${this.baseUrl}/operations`, op, this.headers()));
    }
    localStorage.removeItem('noodo_queue');
    return queue.length;
  }

  contrepasser(id: number, body: any) {
    return firstValueFrom(this.http.post<any>(`${this.baseUrl}/operations/${id}/contrepasser`, body, this.headers()));
  }

  getFactures() {
    return firstValueFrom(this.http.get<any[]>(`${this.baseUrl}/factures`, this.headers()));
  }

  addReglement(factureId: number, montantFcfa: number) {
    return firstValueFrom(this.http.post<any>(`${this.baseUrl}/factures/${factureId}/reglements`, { montantFcfa }, this.headers()));
  }

  getNoeuds() {
    return firstValueFrom(this.http.get<any[]>(`${this.baseUrl}/noeuds`, this.headers()));
  }

  addNoeud(body: any) {
    return firstValueFrom(this.http.post<any>(`${this.baseUrl}/noeuds`, body, this.headers()));
  }

  addVersementNoeud(id: number, montantFcfa: number) {
    return firstValueFrom(this.http.post<any>(`${this.baseUrl}/noeuds/${id}/versements`, { montantFcfa }, this.headers()));
  }
}
