import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, DatePipe, DecimalPipe, FormsModule, PageHeaderComponent],
  template: `
    <app-page-header title="Transacciones" subtitle="Pay-in: copagos y medicamentos vía HelppiuPay">
      <button class="btn-primary" (click)="showForm = !showForm">
        <i class="fi fi-rr-credit-card"></i> Nueva transacción
      </button>
    </app-page-header>

    @if (showForm) {
      <div class="form-card">
        <h3>Crear transacción Pay-in</h3>
        <div class="form-grid">
          <select [(ngModel)]="form.type" class="input">
            <option value="">Tipo</option>
            <option value="copago">Copago</option>
            <option value="cuota_moderadora">Cuota moderadora</option>
            <option value="medicamento">Medicamento</option>
          </select>
          <input [(ngModel)]="form.amount" placeholder="Monto (COP)" type="number" class="input" />
          <input [(ngModel)]="form.affiliate_document" placeholder="Documento afiliado" class="input" />
          <input [(ngModel)]="form.affiliate_name" placeholder="Nombre afiliado" class="input" />
          <input [(ngModel)]="form.description" placeholder="Descripción" class="input" />
        </div>
        <div class="form-actions">
          <button class="btn-primary" (click)="create()" [disabled]="saving()">Generar enlace de pago</button>
          <button class="btn-secondary" (click)="showForm = false">Cancelar</button>
        </div>
      </div>
    }

    @if (selectedItem) {
      <div class="detail-panel">
        <h3>Detalle de transacción <button class="btn-icon" (click)="selectedItem = null"><i class="fi fi-rr-cross-small"></i></button></h3>
        <div class="detail-grid">
          <div class="detail-item"><label>Referencia</label><span>{{ selectedItem.reference }}</span></div>
          <div class="detail-item"><label>Tipo</label><span>{{ selectedItem.type }}</span></div>
          <div class="detail-item"><label>Monto</label><span>$ {{ selectedItem.amount | number:'1.0-0' }}</span></div>
          <div class="detail-item"><label>Afiliado</label><span>{{ selectedItem.affiliate_name }}</span></div>
          <div class="detail-item"><label>Documento</label><span>{{ selectedItem.affiliate_document }}</span></div>
          <div class="detail-item"><label>Estado</label><span class="badge" [class]="'badge-' + selectedItem.status">{{ selectedItem.status }}</span></div>
          <div class="detail-item"><label>Descripción</label><span>{{ selectedItem.description || '-' }}</span></div>
          <div class="detail-item"><label>HelppiuPay ID</label><span>{{ selectedItem.helppiu_session_id || '-' }}</span></div>
          <div class="detail-item"><label>URL de pago</label><span>{{ selectedItem.payment_url || '-' }}</span></div>
          <div class="detail-item"><label>Creado</label><span>{{ selectedItem.created_at | date:'medium' }}</span></div>
        </div>
      </div>
    }

    @if (loading()) {
      <p class="loading-text">Cargando transacciones...</p>
    } @else {
      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>Referencia</th>
              <th>Tipo</th>
              <th>Afiliado</th>
              <th>Monto</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (tx of items(); track tx.id) {
              <tr>
                <td class="mono">{{ tx.reference }}</td>
                <td>{{ tx.type }}</td>
                <td>{{ tx.affiliate_name }}</td>
                <td class="num">$ {{ tx.amount | number:'1.0-0' }}</td>
                <td><span class="badge" [class]="'badge-' + tx.status">{{ tx.status }}</span></td>
                <td>{{ tx.created_at | date:'short' }}</td>
                <td>
                  <div class="actions-cell">
                    <button class="btn-icon" title="Ver detalle" (click)="selectedItem = tx"><i class="fi fi-rr-eye"></i></button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="7" class="empty-row">Sin transacciones</td></tr>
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
  `],
})
export class TransactionsComponent implements OnInit {
  items = signal<any[]>([]);
  loading = signal(true);
  saving = signal(false);
  showForm = false;
  selectedItem: any = null;
  form: any = { type: '', amount: null, affiliate_document: '', affiliate_name: '', description: '' };

  constructor(private api: ApiService) {}
  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getTransactions().subscribe({
      next: (r) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  create(): void {
    this.saving.set(true);
    this.api.createTransaction(this.form).subscribe({
      next: () => { this.showForm = false; this.form = { type: '', amount: null, affiliate_document: '', affiliate_name: '', description: '' }; this.saving.set(false); this.load(); },
      error: () => this.saving.set(false),
    });
  }
}
