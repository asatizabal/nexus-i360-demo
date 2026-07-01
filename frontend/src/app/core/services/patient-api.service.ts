import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PatientApiService {
  private readonly base = `${environment.apiUrl}/patient`;

  constructor(private http: HttpClient) {}

  private params(p?: Record<string, string>): HttpParams {
    let hp = new HttpParams();
    if (p) Object.entries(p).forEach(([k, v]) => (hp = hp.set(k, v)));
    return hp;
  }

  // ── Auth ──
  register(data: any): Observable<any> { return this.http.post(`${this.base}/register`, data); }
  login(data: any): Observable<any> { return this.http.post(`${this.base}/login`, data); }
  getMe(): Observable<any> { return this.http.get(`${this.base}/me`); }

  // ── Dashboard ──
  getDashboard(): Observable<any> { return this.http.get(`${this.base}/dashboard`); }

  // ── Authorizations ──
  getAuthorizations(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/authorizations`, { params: this.params(p) }); }
  getAuthorization(id: number): Observable<any> { return this.http.get(`${this.base}/authorizations/${id}`); }
  explainAuthorization(id: number): Observable<any> { return this.http.get(`${this.base}/authorizations/${id}/explain`); }
  createAuthorization(data: any): Observable<any> { return this.http.post(`${this.base}/authorizations`, data); }

  // ── Appointments ──
  getAppointments(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/appointments`, { params: this.params(p) }); }
  createAppointment(data: any): Observable<any> { return this.http.post(`${this.base}/appointments`, data); }
  cancelAppointment(id: number): Observable<any> { return this.http.put(`${this.base}/appointments/${id}/cancel`, {}); }
  rescheduleAppointment(id: number, data: any): Observable<any> { return this.http.put(`${this.base}/appointments/${id}/reschedule`, data); }

  // ── Medications ──
  getMedications(): Observable<any> { return this.http.get(`${this.base}/medications`); }

  // ── Services (IPS) ──
  getServices(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/services`, { params: this.params(p) }); }
  getService(id: number): Observable<any> { return this.http.get(`${this.base}/services/${id}`); }

  // ── Emergency ──
  emergencyTriage(data: any): Observable<any> { return this.http.post(`${this.base}/emergency/triage`, data); }

  // ── Chat / Case Manager ──
  getChatMessages(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/chat/messages`, { params: this.params(p) }); }
  sendChatMessage(data: any): Observable<any> { return this.http.post(`${this.base}/chat/messages`, data); }
  chatAI(data: any): Observable<any> { return this.http.post(`${this.base}/chat/ai`, data); }
  getCaseManager(): Observable<any> { return this.http.get(`${this.base}/chat/case-manager`); }

  // ── PQRDs ──
  getPqrds(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/pqrds`, { params: this.params(p) }); }
  getPqrd(id: number): Observable<any> { return this.http.get(`${this.base}/pqrds/${id}`); }
  createPqrd(data: FormData): Observable<any> { return this.http.post(`${this.base}/pqrds`, data); }

  // ── Wallet ──
  getWallet(): Observable<any> { return this.http.get(`${this.base}/wallet`); }
  getWalletHistory(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/wallet/history`, { params: this.params(p) }); }
  getWalletQr(walletAuthId: number): Observable<any> { return this.http.get(`${this.base}/wallet/qr/${walletAuthId}`); }
  validateWalletToken(data: any): Observable<any> { return this.http.post(`${this.base}/wallet/validate-token`, data); }

  // ── Alerts ──
  getAlerts(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/alerts`, { params: this.params(p) }); }
  getUnreadAlertCount(): Observable<any> { return this.http.get(`${this.base}/alerts/unread-count`); }
  markAlertRead(id: number): Observable<any> { return this.http.put(`${this.base}/alerts/${id}/read`, {}); }
  markAllAlertsRead(): Observable<any> { return this.http.put(`${this.base}/alerts/mark-all-read`, {}); }

  // ── AI ──
  aiTriage(symptoms: string): Observable<any> { return this.http.post(`${this.base}/ai/triage`, { symptoms }); }
  aiClassifyPqrd(subject: string, description: string): Observable<any> { return this.http.post(`${this.base}/ai/classify-pqrd`, { subject, description }); }
  aiExplainStatus(): Observable<any> { return this.http.post(`${this.base}/ai/explain-status`, {}); }
  aiPredictRisk(): Observable<any> { return this.http.post(`${this.base}/ai/predict-risk`, {}); }
}
