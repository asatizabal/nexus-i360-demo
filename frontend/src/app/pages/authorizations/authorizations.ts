import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-authorizations',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule, PageHeaderComponent],
  template: `
    <app-page-header title="Autorizaciones" subtitle="Gestión de autorizaciones médicas">
      <button class="btn-primary" (click)="openCreate()">
        <i class="fi fi-rr-checkbox"></i> Nueva autorización
      </button>
    </app-page-header>

    @if (showForm) {
      <div class="form-card">
        <h3>{{ editingId ? 'Editar autorización' : 'Crear autorización' }}</h3>
        <div class="form-grid">
          <input [(ngModel)]="form.affiliate_document" placeholder="Documento afiliado" class="input" />
          <input [(ngModel)]="form.affiliate_name" placeholder="Nombre afiliado" class="input" />
          <input [(ngModel)]="form.service_type" placeholder="Tipo de servicio" class="input" />
          <input [(ngModel)]="form.diagnosis_code" placeholder="Código diagnóstico (CIE-10)" class="input" />
          <input [(ngModel)]="form.provider_id" placeholder="ID Prestador" type="number" class="input" />
          <input [(ngModel)]="form.expires_at" placeholder="Vencimiento" type="date" class="input" />
          @if (editingId) {
            <select [(ngModel)]="form.status" class="input">
              <option value="pending">Pendiente</option>
              <option value="approved">Aprobada</option>
              <option value="denied">Denegada</option>
              <option value="expired">Vencida</option>
            </select>
          }
        </div>
        <div class="form-actions">
          <button class="btn-primary" (click)="save()" [disabled]="saving()">
            {{ editingId ? 'Actualizar' : 'Guardar' }}
          </button>
          <button class="btn-secondary" (click)="closeForm()">Cancelar</button>
        </div>
      </div>
    }

    @if (confirmingDelete) {
      <div class="confirm-overlay" (click)="confirmingDelete = null">
        <div class="confirm-dialog" (click)="$event.stopPropagation()">
          <h3>Eliminar autorización</h3>
          <p>¿Eliminar autorización <strong>{{ confirmingDelete.authorization_code }}</strong>?</p>
          <div class="confirm-actions">
            <button class="btn-secondary" (click)="confirmingDelete = null">Cancelar</button>
            <button class="btn-danger" (click)="confirmDelete()">Eliminar</button>
          </div>
        </div>
      </div>
    }

    @if (approving) {
      <div class="confirm-overlay" (click)="cancelApprove()">
        <div class="confirm-dialog approve-dialog" (click)="$event.stopPropagation()">
          <h3>Aprobar y cargar a wallet</h3>
          <p>
            Aprobar <strong>{{ approving.authorization_code || approving.code }}</strong>
            ({{ approving.type }}) para
            <strong>{{ approving.affiliate_name }}</strong>
            y acreditar el monto al Wallet de Salud del paciente.
          </p>
          <div class="form-grid">
            <label class="full">
              <span>Monto a cargar (COP)</span>
              <input type="number" min="0" step="1000" [(ngModel)]="approveAmount" class="input" placeholder="0" />
            </label>
            <label class="full">
              <span>Vence el</span>
              <input type="date" [(ngModel)]="approveExpiresAt" class="input" />
            </label>
          </div>
          <p class="hint">Se generará un bolsillo dedicado con QR de uso en IPS.</p>
          <div class="confirm-actions">
            <button class="btn-secondary" (click)="cancelApprove()">Cancelar</button>
            <button class="btn-primary" (click)="confirmApprove()" [disabled]="!approveAmount || saving()">
              {{ saving() ? 'Procesando...' : 'Aprobar y cargar' }}
            </button>
          </div>
        </div>
      </div>
    }

    @if (walletView) {
      <div class="confirm-overlay" (click)="walletView = null">
        <div class="confirm-dialog wallet-dialog" (click)="$event.stopPropagation()">
          <h3>Wallet del afiliado <span class="mono">{{ walletView.affiliate_id }}</span></h3>
          <p class="balance-line">Saldo total: <strong>\${{ walletView.balance_total | number:'1.0-0' }}</strong></p>
          <table class="mini-table">
            <thead>
              <tr><th>Autorización</th><th>Tipo</th><th>Autorizado</th><th>Usado</th><th>Disponible</th><th>Estado</th><th>Vence</th></tr>
            </thead>
            <tbody>
              @for (w of walletView.authorizations; track w.id) {
                <tr>
                  <td class="mono">{{ w.authorization_code }}</td>
                  <td>{{ w.service_type }}</td>
                  <td>\${{ w.amount_authorized | number:'1.0-0' }}</td>
                  <td>\${{ w.amount_used | number:'1.0-0' }}</td>
                  <td><strong>\${{ w.remaining | number:'1.0-0' }}</strong></td>
                  <td><span class="badge" [class]="'badge-' + w.status">{{ w.status }}</span></td>
                  <td>{{ w.expires_at }}</td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="empty-row">Sin autorizaciones en wallet</td></tr>
              }
            </tbody>
          </table>
          <div class="confirm-actions">
            <button class="btn-secondary" (click)="walletView = null">Cerrar</button>
          </div>
        </div>
      </div>
    }

    @if (selectedItem) {
      <div class="detail-panel">
        <h3>Detalle de autorización <button class="btn-icon" (click)="selectedItem = null"><i class="fi fi-rr-cross-small"></i></button></h3>
        <div class="detail-grid">
          <div class="detail-item"><label>Código</label><span>{{ selectedItem.authorization_code }}</span></div>
          <div class="detail-item"><label>Afiliado</label><span>{{ selectedItem.affiliate_name }}</span></div>
          <div class="detail-item"><label>Documento</label><span>{{ selectedItem.affiliate_document }}</span></div>
          <div class="detail-item"><label>Servicio</label><span>{{ selectedItem.service_type }}</span></div>
          <div class="detail-item"><label>Diagnóstico</label><span>{{ selectedItem.diagnosis_code }}</span></div>
          <div class="detail-item"><label>Prestador</label><span>{{ selectedItem.provider?.name || '-' }}</span></div>
          <div class="detail-item"><label>Estado</label><span class="badge" [class]="'badge-' + selectedItem.status">{{ selectedItem.status }}</span></div>
          <div class="detail-item"><label>Vencimiento</label><span>{{ selectedItem.expires_at | date:'mediumDate' }}</span></div>
          <div class="detail-item"><label>Creado</label><span>{{ selectedItem.created_at | date:'medium' }}</span></div>
        </div>
      </div>
    }

    @if (loading()) {
      <p class="loading-text">Cargando autorizaciones...</p>
    } @else {
      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Afiliado</th>
              <th>Servicio</th>
              <th>Diagnóstico</th>
              <th>Prestador</th>
              <th>Estado</th>
              <th>Vencimiento</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (a of items(); track a.id) {
              <tr>
                <td class="mono">{{ a.authorization_code }}</td>
                <td>{{ a.affiliate_name }}</td>
                <td>{{ a.service_type }}</td>
                <td>{{ a.diagnosis_code }}</td>
                <td>{{ a.provider?.name || '-' }}</td>
                <td><span class="badge" [class]="'badge-' + a.status">{{ a.status }}</span></td>
                <td>{{ a.expires_at | date:'shortDate' }}</td>
                <td>
                  <div class="actions-cell">
                    <button class="btn-icon" title="Ver detalle" (click)="selectedItem = a"><i class="fi fi-rr-eye"></i></button>
                    @if (a.status === 'pending') {
                      <button class="btn-icon success" title="Aprobar y cargar wallet" (click)="openApprove(a)"><i class="fi fi-rr-check"></i></button>
                    }
                    <button class="btn-icon" title="Ver wallet del afiliado" (click)="openWallet(a)"><i class="fi fi-rr-wallet"></i></button>
                    <button class="btn-icon" title="Editar" (click)="openEdit(a)"><i class="fi fi-rr-pencil"></i></button>
                    <button class="btn-icon danger" title="Eliminar" (click)="confirmingDelete = a"><i class="fi fi-rr-trash"></i></button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="8" class="empty-row">Sin autorizaciones</td></tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: [`
    @import '../shared-page.scss';
    .mono { font-family: monospace; font-size: 0.8rem; }
    .approve-dialog { max-width: 480px; }
    .approve-dialog .form-grid label.full { grid-column: 1 / -1; display: flex; flex-direction: column; gap: 0.4rem; }
    .approve-dialog .form-grid label.full span { font-size: 0.85rem; color: #555; }
    .approve-dialog .hint { font-size: 0.8rem; color: #666; margin: 0.5rem 0 0; }
    .wallet-dialog { max-width: 880px; }
    .wallet-dialog .balance-line { font-size: 1.1rem; margin: 0.5rem 0 1rem; }
    .wallet-dialog .balance-line strong { color: #00796b; }
    .mini-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
    .mini-table th, .mini-table td { padding: 0.5rem 0.6rem; text-align: left; border-bottom: 1px solid #eee; }
    .mini-table th { background: #f5f5f5; font-weight: 600; }
    .btn-icon.success { color: #00796b; }
  `],
})
export class AuthorizationsComponent implements OnInit {
  items = signal<any[]>([]);
  loading = signal(true);
  saving = signal(false);
  showForm = false;
  editingId: number | null = null;
  confirmingDelete: any = null;
  selectedItem: any = null;
  approving: any = null;
  approveAmount: number | null = null;
  approveExpiresAt: string = '';
  walletView: any = null;
  form: any = {};

  constructor(private api: ApiService) {}
  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getAuthorizations().subscribe({
      next: (r) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openCreate(): void { this.editingId = null; this.form = {}; this.showForm = true; }
  openEdit(a: any): void {
    this.editingId = a.id;
    this.form = { affiliate_document: a.affiliate_document, affiliate_name: a.affiliate_name, service_type: a.service_type, diagnosis_code: a.diagnosis_code, provider_id: a.provider_id, expires_at: a.expires_at?.split('T')[0], status: a.status };
    this.showForm = true;
  }
  closeForm(): void { this.showForm = false; this.editingId = null; }

  save(): void {
    this.saving.set(true);
    const obs = this.editingId
      ? this.api.updateAuthorization(this.editingId, this.form)
      : this.api.createAuthorization(this.form);
    obs.subscribe({
      next: () => { this.closeForm(); this.saving.set(false); this.load(); },
      error: () => this.saving.set(false),
    });
  }

  confirmDelete(): void {
    const id = this.confirmingDelete.id;
    this.confirmingDelete = null;
    this.api.deleteAuthorization(id).subscribe({ next: () => this.load() });
  }

  openApprove(a: any): void {
    this.approving = a;
    this.approveAmount = null;
    const today = new Date();
    today.setDate(today.getDate() + 30);
    this.approveExpiresAt = today.toISOString().split('T')[0];
  }

  cancelApprove(): void {
    this.approving = null;
    this.approveAmount = null;
  }

  confirmApprove(): void {
    if (!this.approving || !this.approveAmount) return;
    this.saving.set(true);
    const payload: any = {
      status: 'approved',
      wallet_amount: this.approveAmount,
    };
    if (this.approveExpiresAt) {
      payload.expires_at = this.approveExpiresAt;
    }
    this.api.updateAuthorization(this.approving.id, payload).subscribe({
      next: () => { this.cancelApprove(); this.saving.set(false); this.load(); },
      error: () => this.saving.set(false),
    });
  }

  openWallet(a: any): void {
    if (!a.affiliate_id) return;
    this.api.getAffiliateWallet(a.affiliate_id).subscribe({
      next: (r) => { this.walletView = { ...(r.data || r), affiliate_id: a.affiliate_id }; },
    });
  }
}
