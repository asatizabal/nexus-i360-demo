import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PayoutService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  list(params?: Record<string, string>): Observable<any> {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        httpParams = httpParams.set(key, value);
      });
    }
    return this.http.get(`${this.apiUrl}/payouts`, { params: httpParams });
  }

  create(data: { provider_id: number; amount: number; description?: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/payouts`, data);
  }

  get(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/payouts/${id}`);
  }

  getBalance(): Observable<any> {
    return this.http.get(`${this.apiUrl}/wallet/balance`);
  }
}
