import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-regionals',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent],
  template: `
    <app-page-header title="Regionales" subtitle="Estructura organizacional por regionales">
      <button class="btn-primary" (click)="openCreate()">
        <i class="fi fi-rr-marker"></i> Nueva regional
      </button>
    </app-page-header>

    @if (showForm) {
      <div class="form-card">
        <h3>{{ editingId ? 'Editar regional' : 'Crear regional' }}</h3>
        <div class="form-grid">
          <input [(ngModel)]="form.name" placeholder="Nombre de la regional" class="input" />
          <input [(ngModel)]="form.code" placeholder="Código (ej: REG-ANT)" class="input" />
        </div>
        <div class="form-actions">
          <button class="btn-primary" (click)="save()" [disabled]="saving()">
            {{ editingId ? 'Actualizar' : 'Guardar' }}
          </button>
          <button class="btn-secondary" (click)="closeForm()">Cancelar</button>
        </div>
      </div>
    }

    @if (loading()) {
      <p class="loading-text">Cargando regionales...</p>
    } @else {
      <div class="regionals-grid">
        @for (r of items(); track r.id) {
          <div class="regional-card">
            <div class="regional-icon"><i class="fi fi-rr-marker"></i></div>
            <h3>{{ r.name }}</h3>
            <p>{{ r.code }}</p>
            <div class="regional-meta">
              <span><i class="fi fi-rr-users"></i> {{ r.users_count || 0 }} usuarios</span>
              <span><i class="fi fi-rr-building"></i> {{ r.providers_count || 0 }} prestadores</span>
            </div>
            <div class="regional-actions">
              <button class="btn-icon" title="Editar" (click)="openEdit(r)"><i class="fi fi-rr-pencil"></i></button>
            </div>
          </div>
        } @empty {
          <p class="loading-text">Sin regionales configuradas</p>
        }
      </div>
    }
  `,
  styles: [`
    @import '../shared-page.scss';
    .regionals-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; }
    .regional-card {
      background: #fff; border-radius: 10px; padding: 1.25rem;
      box-shadow: 0 1px 4px rgba(0,0,0,0.06); text-align: center;
      h3 { margin: 0.5rem 0 0.25rem; font-size: 1rem; color: #222; }
      p { margin: 0; font-size: 0.8rem; color: #999; }
    }
    .regional-icon { font-size: 1.5rem; color: #0093D1; }
    .regional-meta {
      margin-top: 0.75rem; display: flex; justify-content: center; gap: 1rem;
      font-size: 0.8rem; color: #555;
      i { margin-right: 0.25rem; }
    }
    .regional-actions {
      margin-top: 0.5rem; display: flex; justify-content: center; gap: 0.25rem;
    }
  `],
})
export class RegionalsComponent implements OnInit {
  items = signal<any[]>([]);
  loading = signal(true);
  saving = signal(false);
  showForm = false;
  editingId: number | null = null;
  form: any = { name: '', code: '' };

  constructor(private api: ApiService) {}
  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getRegionals().subscribe({
      next: (r) => { this.items.set(r.data || r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openCreate(): void { this.editingId = null; this.form = { name: '', code: '' }; this.showForm = true; }
  openEdit(r: any): void { this.editingId = r.id; this.form = { name: r.name, code: r.code }; this.showForm = true; }
  closeForm(): void { this.showForm = false; this.editingId = null; }

  save(): void {
    this.saving.set(true);
    const obs = this.editingId
      ? this.api.updateRegional(this.editingId, this.form)
      : this.api.createRegional(this.form);
    obs.subscribe({
      next: () => { this.closeForm(); this.saving.set(false); this.load(); },
      error: () => this.saving.set(false),
    });
  }
}
