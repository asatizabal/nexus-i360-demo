import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  list(params?: Record<string, string>): Observable<any> {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        httpParams = httpParams.set(key, value);
      });
    }
    return this.http.get(`${this.apiUrl}/transactions`, { params: httpParams });
  }

  create(data: { amount: number; type: string; description?: string; affiliate_id?: string; authorization_number?: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/transactions`, data);
  }

  get(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/transactions/${id}`);
  }
}
