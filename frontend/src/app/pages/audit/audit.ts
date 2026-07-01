import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [CommonModule, DatePipe, PageHeaderComponent],
  template: `
    <app-page-header title="Auditoría" subtitle="Registro de actividad y trazabilidad del sistema"></app-page-header>

    @if (loading()) {
      <p class="loading-text">Cargando registros de auditoría...</p>
    } @else {
      <div class="table-card">
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Usuario</th>
              <th>Acción</th>
              <th>Entidad</th>
              <th>ID Entidad</th>
              <th>IP</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            @for (l of items(); track l.id) {
              <tr>
                <td>{{ l.created_at | date:'short' }}</td>
                <td>{{ l.user?.name || 'Sistema' }}</td>
                <td><span class="action-tag" [attr.data-action]="l.action">{{ l.action }}</span></td>
                <td>{{ l.auditable_type }}</td>
                <td class="mono">{{ l.auditable_id }}</td>
                <td class="mono">{{ l.ip_address }}</td>
                <td class="detail">{{ l.description | slice:0:60 }}{{ l.description?.length > 60 ? '...' : '' }}</td>
              </tr>
            } @empty {
              <tr><td colspan="7" class="empty-row">Sin registros de auditoría</td></tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: [`
    @import '../shared-page.scss';
    .mono { font-family: monospace; font-size: 0.8rem; }
    .detail { max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.8rem; color: #666; }
    .action-tag {
      font-size: 0.75rem; font-weight: 600; padding: 0.15rem 0.5rem; border-radius: 10px;
      &[data-action="create"] { background: #e6f9ed; color: #1a8a4a; }
      &[data-action="update"] { background: #e6f0ff; color: #0066cc; }
      &[data-action="delete"] { background: #ffe6e6; color: #cc0000; }
      &[data-action="login"] { background: #fff8e6; color: #b38600; }
    }
  `],
})
export class AuditComponent implements OnInit {
  items = signal<any[]>([]);
  loading = signal(true);

  constructor(private api: ApiService) {}
  ngOnInit(): void {
    this.api.getAuditLogs().subscribe({
      next: (r) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
