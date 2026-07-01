import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-ps-pagos',
  standalone: true,
  imports: [CommonModule, DecimalPipe, DatePipe, PageHeaderComponent],
  template: `
    <app-page-header title="Pagos Recibidos" subtitle="Transferencias Bre-B recibidas de NEXUS I360"></app-page-header>

    @if (selectedItem) {
      <div class="detail-panel">
        <h3>Detalle del pago <button class="btn-icon" (click)="selectedItem = null"><i class="fi fi-rr-cross-small"></i></button></h3>
        <div class="detail-grid">
          <div class="detail-item"><label>Referencia</label><span>{{ selectedItem.reference }}</span></div>
          <div class="detail-item"><label>HelppiuPay ID</label><span>{{ selectedItem.helppiu_payout_id || '-' }}</span></div>
          <div class="detail-item"><label>Monto</label><span class="amount">$ {{ selectedItem.amount | number:'1.0-0' }} COP</span></div>
          <div class="detail-item"><label>Estado</label><span class="badge" [class]="'badge-' + selectedItem.status">{{ selectedItem.status }}</span></div>
          <div class="detail-item"><label>Clave Bre-B</label><span>{{ selectedItem.bre_b_key }}</span></div>
          <div class="detail-item"><label>Descripción</label><span>{{ selectedItem.description || '-' }}</span></div>
          <div class="detail-item"><label>Fecha</label><span>{{ selectedItem.created_at | date:'medium' }}</span></div>
          <div class="detail-item"><label>Webhook</label><span>{{ selectedItem.webhook_received_at ? (selectedItem.webhook_received_at | date:'medium') : 'No recibido' }}</span></div>
        </div>
      </div>
    }

    @if (loading()) {
      <p class="loading-text">Cargando pagos...</p>
    } @else {
      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>Referencia</th>
              <th>Monto</th>
              <th>Clave Bre-B</th>
              <th>Descripción</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (p of items(); track p.id) {
              <tr>
                <td class="mono">{{ p.reference }}</td>
                <td class="num">$ {{ p.amount | number:'1.0-0' }}</td>
                <td class="mono">{{ p.bre_b_key }}</td>
                <td>{{ p.description }}</td>
                <td><span class="badge" [class]="'badge-' + p.status">{{ p.status }}</span></td>
                <td>{{ p.created_at | date:'shortDate' }}</td>
                <td>
                  <button class="btn-icon" title="Ver detalle" (click)="selectedItem = p"><i class="fi fi-rr-eye"></i></button>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="7" class="empty-row">Sin pagos recibidos</td></tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: [`
    @import '../shared-page.scss';
    .mono { font-family: monospace; font-size: 0.8rem; }
    .num { font-weight: 600; white-space: nowrap; }
    .amount { font-size: 1.1rem; font-weight: 700; color: #10B981; }
  `],
})
export class PsPagosComponent implements OnInit {
  items = signal<any[]>([]);
  loading = signal(true);
  selectedItem: any = null;

  constructor(private api: ApiService) {}
  ngOnInit(): void {
    this.api.getPsPayments().subscribe({
      next: (r) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
