import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-wallet',
  standalone: true,
  imports: [CommonModule, DecimalPipe, PageHeaderComponent],
  template: `
    <app-page-header title="Wallet HelppiuPay" subtitle="Balance y estado de la cuenta de pagos"></app-page-header>

    @if (loading()) {
      <p class="loading-text">Consultando balance...</p>
    } @else if (data()) {
      <div class="wallet-grid">
        <div class="wallet-card main">
          <div class="wallet-icon"><i class="fi fi-rr-wallet"></i></div>
          <div class="wallet-info">
            <span class="wallet-label">Balance disponible</span>
            <span class="wallet-amount">$ {{ data().balance | number:'1.0-0' }} <small>COP</small></span>
          </div>
        </div>
        <div class="wallet-card">
          <div class="wallet-icon"><i class="fi fi-rr-arrow-down-to-line"></i></div>
          <div class="wallet-info">
            <span class="wallet-label">Total recaudado (Pay-in)</span>
            <span class="wallet-amount">$ {{ data().total_in | number:'1.0-0' }}</span>
          </div>
        </div>
        <div class="wallet-card">
          <div class="wallet-icon"><i class="fi fi-rr-arrow-up-from-line"></i></div>
          <div class="wallet-info">
            <span class="wallet-label">Total dispersado (Pay-out)</span>
            <span class="wallet-amount">$ {{ data().total_out | number:'1.0-0' }}</span>
          </div>
        </div>
      </div>
    } @else {
      <div class="wallet-grid">
        <div class="wallet-card main">
          <div class="wallet-icon"><i class="fi fi-rr-wallet"></i></div>
          <div class="wallet-info">
            <span class="wallet-label">Balance disponible</span>
            <span class="wallet-amount secondary">No disponible</span>
            <small class="wallet-note">Configure las credenciales de HelppiuPay</small>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    @import '../shared-page.scss';
    .wallet-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.25rem; }
    .wallet-card {
      background: #fff; border-radius: 12px; padding: 1.5rem;
      box-shadow: 0 1px 6px rgba(0,0,0,0.06);
      display: flex; align-items: center; gap: 1.25rem;
      &.main { border-left: 4px solid #0093D1; }
    }
    .wallet-icon { font-size: 1.75rem; color: #0093D1; display: flex; }
    .wallet-info { display: flex; flex-direction: column; }
    .wallet-label { font-size: 0.8rem; color: #777; text-transform: uppercase; letter-spacing: 0.03em; }
    .wallet-amount {
      font-size: 1.75rem; font-weight: 700; color: #222; margin-top: 0.25rem;
      small { font-size: 0.85rem; font-weight: 400; color: #999; }
      &.secondary { font-size: 1.2rem; color: #999; }
    }
    .wallet-note { color: #999; margin-top: 0.25rem; }
  `],
})
export class WalletComponent implements OnInit {
  data = signal<any>(null);
  loading = signal(true);

  constructor(private api: ApiService) {}
  ngOnInit(): void {
    this.api.getWalletBalance().subscribe({
      next: (d) => { this.data.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
