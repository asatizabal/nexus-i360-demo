import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private params(p?: Record<string, string>): HttpParams {
    let hp = new HttpParams();
    if (p) Object.entries(p).forEach(([k, v]) => (hp = hp.set(k, v)));
    return hp;
  }

  // ── Regionals ──
  getRegionals(): Observable<any> { return this.http.get(`${this.base}/regionals`); }
  createRegional(data: any): Observable<any> { return this.http.post(`${this.base}/regionals`, data); }
  updateRegional(id: number, data: any): Observable<any> { return this.http.put(`${this.base}/regionals/${id}`, data); }

  // ── Providers ──
  getProviders(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/providers`, { params: this.params(p) }); }
  createProvider(data: any): Observable<any> { return this.http.post(`${this.base}/providers`, data); }
  getProvider(id: number): Observable<any> { return this.http.get(`${this.base}/providers/${id}`); }
  updateProvider(id: number, data: any): Observable<any> { return this.http.put(`${this.base}/providers/${id}`, data); }
  deleteProvider(id: number): Observable<any> { return this.http.delete(`${this.base}/providers/${id}`); }

  // ── Affiliates ──
  getAffiliates(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/affiliates`, { params: this.params(p) }); }
  createAffiliate(data: any): Observable<any> { return this.http.post(`${this.base}/affiliates`, data); }
  getAffiliate(id: number): Observable<any> { return this.http.get(`${this.base}/affiliates/${id}`); }
  updateAffiliate(id: number, data: any): Observable<any> { return this.http.put(`${this.base}/affiliates/${id}`, data); }
  deleteAffiliate(id: number): Observable<any> { return this.http.delete(`${this.base}/affiliates/${id}`); }

  // ── Users ──
  getUsers(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/users`, { params: this.params(p) }); }
  createUser(data: any): Observable<any> { return this.http.post(`${this.base}/users`, data); }
  updateUser(id: number, data: any): Observable<any> { return this.http.put(`${this.base}/users/${id}`, data); }
  deleteUser(id: number): Observable<any> { return this.http.delete(`${this.base}/users/${id}`); }

  // ── Authorizations ──
  getAuthorizations(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/authorizations`, { params: this.params(p) }); }
  createAuthorization(data: any): Observable<any> { return this.http.post(`${this.base}/authorizations`, data); }
  getAuthorization(id: number): Observable<any> { return this.http.get(`${this.base}/authorizations/${id}`); }
  updateAuthorization(id: number, data: any): Observable<any> { return this.http.put(`${this.base}/authorizations/${id}`, data); }
  deleteAuthorization(id: number): Observable<any> { return this.http.delete(`${this.base}/authorizations/${id}`); }
  getAffiliateWallet(affiliateId: string | number): Observable<any> { return this.http.get(`${this.base}/affiliates/${affiliateId}/wallet`); }

  // ── Dispensations ──
  getDispensations(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/dispensations`, { params: this.params(p) }); }
  createDispensation(data: any): Observable<any> { return this.http.post(`${this.base}/dispensations`, data); }
  updateDispensation(id: number, data: any): Observable<any> { return this.http.put(`${this.base}/dispensations/${id}`, data); }
  deleteDispensation(id: number): Observable<any> { return this.http.delete(`${this.base}/dispensations/${id}`); }

  // ── PQRDs ──
  getPqrds(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/pqrds`, { params: this.params(p) }); }
  createPqrd(data: any): Observable<any> { return this.http.post(`${this.base}/pqrds`, data); }
  getPqrd(id: number): Observable<any> { return this.http.get(`${this.base}/pqrds/${id}`); }
  updatePqrd(id: number, data: any): Observable<any> { return this.http.put(`${this.base}/pqrds/${id}`, data); }
  deletePqrd(id: number): Observable<any> { return this.http.delete(`${this.base}/pqrds/${id}`); }

  // ── Appointments ──
  getAppointments(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/appointments`, { params: this.params(p) }); }
  createAppointment(data: any): Observable<any> { return this.http.post(`${this.base}/appointments`, data); }
  updateAppointment(id: number, data: any): Observable<any> { return this.http.put(`${this.base}/appointments/${id}`, data); }
  deleteAppointment(id: number): Observable<any> { return this.http.delete(`${this.base}/appointments/${id}`); }

  // ── Cases ──
  getCases(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/cases`, { params: this.params(p) }); }
  createCase(data: any): Observable<any> { return this.http.post(`${this.base}/cases`, data); }
  getCase(id: number): Observable<any> { return this.http.get(`${this.base}/cases/${id}`); }
  updateCase(id: number, data: any): Observable<any> { return this.http.put(`${this.base}/cases/${id}`, data); }
  deleteCase(id: number): Observable<any> { return this.http.delete(`${this.base}/cases/${id}`); }
  addCaseFollowUp(id: number, data: any): Observable<any> { return this.http.post(`${this.base}/cases/${id}/follow-ups`, data); }

  // ── Transactions ──
  getTransactions(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/transactions`, { params: this.params(p) }); }
  createTransaction(data: any): Observable<any> { return this.http.post(`${this.base}/transactions`, data); }
  getTransaction(id: number): Observable<any> { return this.http.get(`${this.base}/transactions/${id}`); }

  // ── Payouts ──
  getPayouts(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/payouts`, { params: this.params(p) }); }
  createPayout(data: any): Observable<any> { return this.http.post(`${this.base}/payouts`, data); }
  getWalletBalance(): Observable<any> { return this.http.get(`${this.base}/wallet/balance`); }

  // ── Reports ──
  getKpis(): Observable<any> { return this.http.get(`${this.base}/kpis`); }
  getReportSummary(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/reports/summary`, { params: this.params(p) }); }

  // ── Audit ──
  getAuditLogs(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/audit-logs`, { params: this.params(p) }); }

  // ── Portal Prestador (PS) ──
  getPsDashboard(): Observable<any> { return this.http.get(`${this.base}/ps/dashboard`); }
  getPsInvoices(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/ps/invoices`, { params: this.params(p) }); }
  getPsPayments(): Observable<any> { return this.http.get(`${this.base}/ps/payments`); }
  getPsServices(): Observable<any> { return this.http.get(`${this.base}/ps/services`); }
  getPsReconciliation(): Observable<any> { return this.http.get(`${this.base}/ps/reconciliation`); }

  // ── Gestión Pagos a Prestadores (Admin) ──
  getProviderInvoices(p?: Record<string, string>): Observable<any> { return this.http.get(`${this.base}/provider-invoices`, { params: this.params(p) }); }
  getProviderInvoicesSummary(): Observable<any> { return this.http.get(`${this.base}/provider-invoices/summary`); }
  createProviderInvoice(data: any): Observable<any> { return this.http.post(`${this.base}/provider-invoices`, data); }
  approveProviderInvoice(id: number): Observable<any> { return this.http.post(`${this.base}/provider-invoices/${id}/approve`, {}); }
  payProviderInvoice(id: number): Observable<any> { return this.http.post(`${this.base}/provider-invoices/${id}/pay`, {}); }
}
