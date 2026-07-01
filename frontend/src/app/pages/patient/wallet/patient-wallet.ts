import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { PatientApiService } from '../../../core/services/patient-api.service';

@Component({
  selector: 'app-patient-wallet',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe],
  template: `
    <div class="patient-page">
      <h2><i class="fi fi-rr-wallet"></i> Wallet de Salud</h2>

      @if (loading()) {
        <div class="loading">Cargando wallet...</div>
      } @else {

        <!-- Balance Card -->
        <div class="balance-card">
          <span class="balance-label">Saldo disponible</span>
          <span class="balance-amount">{{ wallet()?.balance_total | currency:'COP':'symbol-narrow':'1.0-0' }}</span>
        </div>

        <!-- Breakdown by Service Type -->
        @if (wallet()?.breakdown && wallet().breakdown.length > 0) {
          <div class="section">
            <h3>Desglose por servicio</h3>
            <div class="breakdown-grid">
              @for (b of wallet().breakdown; track b.service_type) {
                <div class="breakdown-item">
                  <i [class]="serviceIcon(b.service_type)"></i>
                  <div class="break-info">
                    <span class="break-type">{{ serviceLabel(b.service_type) }}</span>
                    <span class="break-amount">{{ b.total | currency:'COP':'symbol-narrow':'1.0-0' }}</span>
                  </div>
                </div>
              }
            </div>
          </div>
        }

        <!-- Active Authorizations with QR -->
        @if (wallet()?.active_authorizations && wallet().active_authorizations.length > 0) {
          <div class="section">
            <h3>Autorizaciones activas</h3>
            <div class="auth-list">
              @for (a of wallet().active_authorizations; track a.id) {
                <div class="auth-card">
                  <div class="auth-top">
                    <span class="auth-service">{{ serviceLabel(a.service_type) }}</span>
                    <span class="auth-remaining">{{ a.remaining | currency:'COP':'symbol-narrow':'1.0-0' }} restante</span>
                  </div>
                  <div class="auth-bar">
                    <div class="auth-progress" [style.width.%]="usagePercent(a)"></div>
                  </div>
                  <div class="auth-meta">
                    <span>Autorizado: {{ a.amount_authorized | currency:'COP':'symbol-narrow':'1.0-0' }}</span>
                    <span>Vence: {{ a.expires_at | date:'d MMM' }}</span>
                  </div>
                  <button class="btn-qr" (click)="showQr(a)">
                    <i class="fi fi-rr-apps"></i> Mostrar QR
                  </button>
                </div>
              }
            </div>
          </div>
        }

        <!-- Transaction History -->
        <div class="section">
          <h3>Historial de transacciones</h3>
          @if (transactions().length === 0) {
            <p class="empty-text">Sin transacciones aún</p>
          } @else {
            <div class="tx-list">
              @for (t of transactions(); track t.id) {
                <div class="tx-row">
                  <div class="tx-icon" [class]="t.type === 'credit' ? 'tx-credit' : 'tx-debit'">
                    <i [class]="t.type === 'credit' ? 'fi fi-rr-arrow-down' : 'fi fi-rr-arrow-up'"></i>
                  </div>
                  <div class="tx-info">
                    <span class="tx-desc">{{ t.description }}</span>
                    <span class="tx-date">{{ t.created_at | date:'d MMM yyyy, HH:mm' }}</span>
                  </div>
                  <span class="tx-amount" [class]="t.type === 'credit' ? 'amount-credit' : 'amount-debit'">
                    {{ t.type === 'credit' ? '+' : '-' }}{{ t.amount | currency:'COP':'symbol-narrow':'1.0-0' }}
                  </span>
                </div>
              }
            </div>
            @if (hasMoreTx()) {
              <button class="btn-more" (click)="loadMoreTx()">Ver más</button>
            }
          }
        </div>
      }

      <!-- QR Fullscreen Modal -->
      @if (qrData()) {
        <div class="qr-overlay" (click)="qrData.set(null)">
          <div class="qr-modal" (click)="$event.stopPropagation()">
            <button class="btn-close-qr" (click)="qrData.set(null)"><i class="fi fi-rr-cross-small"></i></button>
            <h3>Presenta este QR en la IPS</h3>
            <div class="qr-display">
              <div class="qr-placeholder">
                <img [src]="'https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=' + encodeQR(qrData().qr_token)" alt="QR Code" width="240" height="240" />
              </div>
            </div>
            <div class="qr-info">
              <p><strong>Servicio:</strong> {{ serviceLabel(qrData().service_type) }}</p>
              <p><strong>Disponible:</strong> {{ qrData().remaining | currency:'COP':'symbol-narrow':'1.0-0' }}</p>
              <p><strong>Vence:</strong> {{ qrData().expires_at | date:'d MMM yyyy' }}</p>
            </div>
            <p class="qr-hint">El prestador escaneará este código para validar tu servicio</p>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .patient-page { padding: 1rem; max-width: 800px; margin: 0 auto; }
    h2 { font-size: 1.2rem; color: #333; display: flex; align-items: center; gap: 0.5rem; margin: 0 0 1rem; i { color: #00b894; } }
    .loading { text-align: center; padding: 3rem; color: #666; }

    .balance-card { background: linear-gradient(135deg, #00b894, #00796b); color: #fff; border-radius: 16px; padding: 1.5rem; text-align: center; margin-bottom: 1.25rem; }
    .balance-label { display: block; font-size: 0.85rem; opacity: 0.8; }
    .balance-amount { display: block; font-size: 2rem; font-weight: 700; margin-top: 0.25rem; }

    .section { margin-bottom: 1.5rem; h3 { font-size: 1rem; color: #333; margin: 0 0 0.75rem; } }

    .breakdown-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
    .breakdown-item { display: flex; align-items: center; gap: 0.75rem; background: #fff; border-radius: 12px; padding: 0.75rem; box-shadow: 0 2px 6px rgba(0,0,0,0.05);
      i { font-size: 1.25rem; color: #00b894; }
    }
    .break-info { display: flex; flex-direction: column; }
    .break-type { font-size: 0.75rem; color: #666; }
    .break-amount { font-size: 0.95rem; font-weight: 600; color: #333; }

    .auth-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .auth-card { background: #fff; border-radius: 12px; padding: 1rem; box-shadow: 0 2px 6px rgba(0,0,0,0.05); }
    .auth-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; }
    .auth-service { font-size: 0.9rem; font-weight: 600; color: #333; }
    .auth-remaining { font-size: 0.85rem; color: #00b894; font-weight: 600; }
    .auth-bar { background: #e8e8e8; border-radius: 6px; height: 8px; overflow: hidden; margin-bottom: 0.5rem; }
    .auth-progress { background: linear-gradient(90deg, #00b894, #00796b); height: 100%; border-radius: 6px; transition: width 0.3s; }
    .auth-meta { display: flex; justify-content: space-between; font-size: 0.75rem; color: #999; margin-bottom: 0.75rem; }
    .btn-qr { width: 100%; padding: 0.6rem; background: #00b894; color: #fff; border: none; border-radius: 8px; font-size: 0.85rem; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.4rem; }

    .tx-list { display: flex; flex-direction: column; }
    .tx-row { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 0; border-bottom: 1px solid #f5f5f5; }
    .tx-icon { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
      &.tx-credit { background: #e8f5e9; color: #2e7d32; }
      &.tx-debit { background: #ffebee; color: #c62828; }
    }
    .tx-info { flex: 1; display: flex; flex-direction: column; }
    .tx-desc { font-size: 0.85rem; color: #333; }
    .tx-date { font-size: 0.7rem; color: #999; }
    .tx-amount { font-size: 0.9rem; font-weight: 600; white-space: nowrap; }
    .amount-credit { color: #2e7d32; }
    .amount-debit { color: #c62828; }

    .empty-text { text-align: center; color: #999; font-size: 0.9rem; padding: 1rem 0; }
    .btn-more { width: 100%; padding: 0.6rem; background: #f5f5f5; border: none; border-radius: 8px; color: #666; cursor: pointer; margin-top: 0.5rem; }

    .qr-overlay { position: fixed; inset: 0; z-index: 400; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; }
    .qr-modal { background: #fff; border-radius: 20px; padding: 2rem; max-width: 340px; width: 90%; text-align: center; position: relative;
      h3 { margin: 0 0 1rem; font-size: 1.1rem; color: #333; }
    }
    .btn-close-qr { position: absolute; top: 0.75rem; right: 0.75rem; background: none; border: none; font-size: 1.25rem; cursor: pointer; color: #999; }
    .qr-display { margin-bottom: 1rem;
      img { border-radius: 12px; }
    }
    .qr-info { text-align: left; font-size: 0.85rem; p { margin: 0.25rem 0; color: #333; } }
    .qr-hint { margin-top: 1rem; font-size: 0.75rem; color: #999; }

    @media (max-width: 480px) { .breakdown-grid { grid-template-columns: 1fr; } }
  `],
})
export class PatientWalletComponent implements OnInit {
  wallet = signal<any>(null);
  transactions = signal<any[]>([]);
  loading = signal(true);
  qrData = signal<any>(null);
  txPage = 1;
  hasMoreTx = signal(false);

  constructor(private patientApi: PatientApiService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.patientApi.getWallet().subscribe({
      next: (r: any) => {
        this.wallet.set(r.data || r);
        this.loadTx();
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  loadTx(): void {
    this.patientApi.getWalletHistory({ page: String(this.txPage) }).subscribe({
      next: (r: any) => {
        const data = r.data?.data || r.data || [];
        this.transactions.set([...this.transactions(), ...data]);
        this.hasMoreTx.set(!!r.data?.next_page_url);
      },
    });
  }

  loadMoreTx(): void { this.txPage++; this.loadTx(); }

  showQr(auth: any): void { this.qrData.set(auth); }
  encodeQR(token: string): string { return encodeURIComponent(token); }

  usagePercent(a: any): number {
    if (!a.amount_authorized || a.amount_authorized === 0) return 0;
    return Math.min(100, ((a.amount_used || 0) / a.amount_authorized) * 100);
  }

  serviceIcon(type: string): string {
    const m: Record<string, string> = {
      consulta: 'fi fi-rr-stethoscope', laboratorio: 'fi fi-rr-flask', imagen: 'fi fi-rr-picture',
      medicamento: 'fi fi-rr-medicine', cirugia: 'fi fi-rr-scalpel', terapia: 'fi fi-rr-heart-rate',
      hospitalizacion: 'fi fi-rr-bed', otro: 'fi fi-rr-apps',
    };
    return m[type] || 'fi fi-rr-apps';
  }

  serviceLabel(type: string): string {
    const m: Record<string, string> = {
      consulta: 'Consultas', laboratorio: 'Laboratorios', imagen: 'Imágenes',
      medicamento: 'Medicamentos', cirugia: 'Cirugías', terapia: 'Terapias',
      hospitalizacion: 'Hospitalización', otro: 'Otros',
    };
    return m[type] || type;
  }
}
