import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PatientApiService } from '../../../core/services/patient-api.service';

@Component({
  selector: 'app-patient-services',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="patient-page">
      <div class="page-header">
        <h2><i class="fi fi-rr-search-alt"></i> Buscar Servicios</h2>
      </div>

      <!-- Search bar -->
      <div class="search-bar">
        <div class="search-input">
          <i class="fi fi-rr-search"></i>
          <input type="text" [(ngModel)]="searchQuery" (input)="onSearch()" placeholder="Buscar por nombre, ciudad...">
        </div>
      </div>

      <!-- Filters -->
      <div class="filter-bar">
        @for (f of typeFilters; track f.value) {
          <button [class.active]="activeType() === f.value" (click)="filterByType(f.value)">
            <i class="{{ f.icon }}"></i> {{ f.label }}
          </button>
        }
      </div>

      @if (loading()) {
        <div class="loading">Buscando servicios...</div>
      } @else if (items().length === 0) {
        <div class="empty">
          <i class="fi fi-rr-hospital"></i>
          <p>No se encontraron IPS{{ searchQuery ? ' para "' + searchQuery + '"' : '' }}.</p>
        </div>
      } @else {
        <div class="results-count">{{ total() }} resultado{{ total() !== 1 ? 's' : '' }}</div>
        <div class="provider-grid">
          @for (prov of items(); track prov.id) {
            <div class="provider-card" (click)="viewProvider(prov)">
              <div class="prov-header">
                <div class="prov-icon">
                  <i class="{{ provIcon(prov.type) }}"></i>
                </div>
                <div class="prov-info">
                  <h4>{{ prov.name }}</h4>
                  <p class="prov-type">{{ prov.type }}</p>
                </div>
              </div>
              <div class="prov-details">
                @if (prov.city) {
                  <div class="prov-detail"><i class="fi fi-rr-marker"></i> {{ prov.city }}</div>
                }
                @if (prov.address) {
                  <div class="prov-detail"><i class="fi fi-rr-map-pin"></i> {{ prov.address }}</div>
                }
                @if (prov.phone) {
                  <div class="prov-detail"><i class="fi fi-rr-phone-call"></i> {{ prov.phone }}</div>
                }
              </div>
              <div class="prov-actions">
                <button class="btn-appointment" (click)="requestAppointment(prov, $event)">
                  <i class="fi fi-rr-calendar-plus"></i> Pedir cita aquí
                </button>
              </div>
            </div>
          }
        </div>
      }

      <!-- Provider detail modal -->
      @if (selected()) {
        <div class="modal-overlay" (click)="selected.set(null)">
          <div class="modal-card" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3>{{ selected().name }}</h3>
              <button (click)="selected.set(null)" class="btn-close"><i class="fi fi-rr-cross-small"></i></button>
            </div>
            <div class="modal-body">
              <div class="detail-grid">
                <div class="detail-item"><label>Tipo</label><span>{{ selected().type }}</span></div>
                <div class="detail-item"><label>NIT</label><span>{{ selected().nit }}</span></div>
                <div class="detail-item"><label>Ciudad</label><span>{{ selected().city }}</span></div>
                <div class="detail-item"><label>Nivel</label><span>{{ selected().level || 'N/A' }}</span></div>
                <div class="detail-item full"><label>Dirección</label><span>{{ selected().address || 'Sin dirección' }}</span></div>
                <div class="detail-item"><label>Teléfono</label><span>{{ selected().phone || 'Sin teléfono' }}</span></div>
                <div class="detail-item"><label>Email</label><span>{{ selected().email || 'Sin email' }}</span></div>
              </div>
              <button class="btn-primary full" (click)="requestAppointment(selected(), $event)">
                <i class="fi fi-rr-calendar-plus"></i> Pedir cita en esta IPS
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .patient-page { padding: 1rem; max-width: 800px; margin: 0 auto; }
    .page-header { margin-bottom: 1rem;
      h2 { font-size: 1.2rem; color: #333; display: flex; align-items: center; gap: 0.5rem; margin: 0; i { color: #00b894; } }
    }
    .search-bar { margin-bottom: 1rem; }
    .search-input { display: flex; align-items: center; background: #fff; border: 1px solid #ddd; border-radius: 12px; padding: 0 1rem; box-shadow: 0 2px 8px rgba(0,0,0,0.04);
      i { color: #999; font-size: 1rem; }
      input { flex: 1; border: none; padding: 0.75rem 0.5rem; font-size: 0.9rem; outline: none; background: transparent; }
    }
    .filter-bar { display: flex; gap: 0.5rem; overflow-x: auto; margin-bottom: 1rem; padding-bottom: 0.25rem;
      button { padding: 0.5rem 0.75rem; border: 1px solid #ddd; border-radius: 20px; background: #fff; color: #666; font-size: 0.78rem; cursor: pointer; white-space: nowrap; display: flex; align-items: center; gap: 0.3rem;
        &.active { background: #00b894; color: #fff; border-color: #00b894; }
      }
    }
    .loading, .empty { text-align: center; padding: 3rem 1rem; color: #666;
      i { font-size: 3rem; color: #ddd; display: block; margin-bottom: 1rem; }
    }
    .results-count { font-size: 0.8rem; color: #999; margin-bottom: 0.75rem; }
    .provider-grid { display: flex; flex-direction: column; gap: 0.75rem; }
    .provider-card { background: #fff; border-radius: 12px; padding: 1rem; box-shadow: 0 2px 8px rgba(0,0,0,0.06); cursor: pointer; transition: box-shadow 0.2s;
      &:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.1); }
    }
    .prov-header { display: flex; align-items: center; gap: 0.75rem; }
    .prov-icon { width: 40px; height: 40px; border-radius: 10px; background: #e0f2f1; display: flex; align-items: center; justify-content: center;
      i { color: #00796b; font-size: 1.1rem; }
    }
    .prov-info { flex: 1;
      h4 { margin: 0; font-size: 0.95rem; color: #333; }
      .prov-type { margin: 0; font-size: 0.75rem; color: #999; text-transform: capitalize; }
    }
    .prov-details { margin-top: 0.5rem; display: flex; flex-direction: column; gap: 0.25rem;
      .prov-detail { font-size: 0.8rem; color: #666; display: flex; align-items: center; gap: 0.4rem;
        i { color: #999; width: 16px; text-align: center; }
      }
    }
    .prov-actions { margin-top: 0.75rem; }
    .btn-appointment { width: 100%; padding: 0.6rem; border: 1px solid #00b894; border-radius: 8px; background: #f0fdf4; color: #00796b; font-size: 0.85rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.4rem;
      &:hover { background: #00b894; color: #fff; }
    }
    .btn-primary { padding: 0.75rem 1.5rem; background: linear-gradient(135deg, #00b894, #00796b); color: #fff; border: none; border-radius: 10px; font-size: 0.9rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem;
      &.full { width: 100%; }
    }
    .modal-overlay { position: fixed; inset: 0; z-index: 300; background: rgba(0,0,0,0.5); display: flex; align-items: flex-end; justify-content: center; }
    .modal-card { background: #fff; border-radius: 16px 16px 0 0; width: 100%; max-width: 500px; max-height: 85vh; overflow-y: auto; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.25rem; border-bottom: 1px solid #f0f0f0;
      h3 { margin: 0; font-size: 1.1rem; }
    }
    .btn-close { background: none; border: none; font-size: 1.25rem; cursor: pointer; color: #999; }
    .modal-body { padding: 1.25rem; }
    .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.25rem; }
    .detail-item { display: flex; flex-direction: column; gap: 2px;
      label { font-size: 0.75rem; color: #999; text-transform: uppercase; }
      span { font-size: 0.9rem; color: #333; }
      &.full { grid-column: 1 / -1; }
    }
    @media (min-width: 600px) { .modal-card { border-radius: 16px; margin: auto; }
      .provider-grid { display: grid; grid-template-columns: 1fr 1fr; }
    }
  `],
})
export class PatientServicesComponent implements OnInit {
  items = signal<any[]>([]);
  total = signal(0);
  loading = signal(true);
  selected = signal<any>(null);
  searchQuery = '';
  activeType = signal('all');
  private searchTimeout: any;

  typeFilters = [
    { label: 'Todos', value: 'all', icon: 'fi fi-rr-list' },
    { label: 'Hospital', value: 'hospital', icon: 'fi fi-rr-hospital' },
    { label: 'Clínica', value: 'clinica', icon: 'fi fi-rr-clinic-medical' },
    { label: 'IPS', value: 'ips', icon: 'fi fi-rr-building' },
    { label: 'Laboratorio', value: 'laboratorio', icon: 'fi fi-rr-flask' },
  ];

  constructor(private api: PatientApiService, private router: Router) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    const params: Record<string, string> = {};
    if (this.searchQuery.trim()) params['q'] = this.searchQuery.trim();
    if (this.activeType() !== 'all') params['type'] = this.activeType();

    this.api.getServices(params).subscribe({
      next: (r: any) => {
        const data = r.data || r;
        this.items.set(Array.isArray(data) ? data : data.data || []);
        this.total.set(Array.isArray(data) ? data.length : data.total || data.data?.length || 0);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSearch(): void {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => this.load(), 400);
  }

  filterByType(value: string): void {
    this.activeType.set(value);
    this.load();
  }

  viewProvider(prov: any): void {
    this.selected.set(prov);
  }

  provIcon(type: string): string {
    const map: Record<string, string> = { hospital: 'fi fi-rr-hospital', clinica: 'fi fi-rr-clinic-medical', ips: 'fi fi-rr-building', laboratorio: 'fi fi-rr-flask' };
    return map[type?.toLowerCase()] || 'fi fi-rr-building';
  }

  requestAppointment(prov: any, event: Event): void {
    event.stopPropagation();
    this.selected.set(null);
    this.router.navigate(['/patient/appointments'], { queryParams: { provider: prov.name } });
  }
}
