import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  permission?: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
  onlyRole?: string;
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class LayoutComponent implements OnInit {
  sidebarOpen = true;

  navGroups: NavGroup[] = [
    {
      title: 'MI PORTAL PS',
      onlyRole: 'IPS',
      items: [
        { label: 'Dashboard PS', icon: 'fi fi-rr-chart-pie-alt', route: '/ps-dashboard', permission: 'ps.dashboard' },
        { label: 'Mi Cartera', icon: 'fi fi-rr-file-invoice-dollar', route: '/ps-cartera', permission: 'ps.invoices' },
        { label: 'Pagos Recibidos', icon: 'fi fi-rr-check-circle', route: '/ps-pagos', permission: 'ps.payments' },
        { label: 'Conciliaciones', icon: 'fi fi-rr-chart-histogram', route: '/ps-conciliaciones', permission: 'ps.reports' },
      ],
    },
    {
      title: 'COMMAND',
      items: [
        { label: 'Dashboard', icon: 'fi fi-rr-chart-pie-alt', route: '/dashboard', permission: 'dashboard.view' },
        { label: 'KPIs Semáforo', icon: 'fi fi-rr-signal-alt-2', route: '/kpis', permission: 'kpis.view' },
        { label: 'Reportes', icon: 'fi fi-rr-document', route: '/reports', permission: 'reports.view' },
      ],
    },
    {
      title: 'ACCESS',
      items: [
        { label: 'Autorizaciones', icon: 'fi fi-rr-checkbox', route: '/authorizations', permission: 'authorizations.list' },
        { label: 'Dispensaciones', icon: 'fi fi-rr-capsules', route: '/dispensations', permission: 'dispensations.list' },
        { label: 'PQRD', icon: 'fi fi-rr-envelope', route: '/pqrds', permission: 'pqrds.list' },
        { label: 'Citas', icon: 'fi fi-rr-calendar', route: '/appointments', permission: 'appointments.list' },
      ],
    },
    {
      title: 'FINANCE',
      items: [
        { label: 'Transacciones', icon: 'fi fi-rr-credit-card', route: '/transactions', permission: 'transactions.list' },
        { label: 'Payouts', icon: 'fi fi-rr-bank', route: '/payouts', permission: 'payouts.list' },
        { label: 'Wallet', icon: 'fi fi-rr-wallet', route: '/wallet', permission: 'wallet.view' },
        { label: 'Pagos a Prestadores', icon: 'fi fi-rr-money-check-edit', route: '/provider-payments', permission: 'provider-invoices.list' },
      ],
    },
    {
      title: 'NETWORK',
      items: [
        { label: 'Prestadores', icon: 'fi fi-rr-building', route: '/providers', permission: 'providers.list' },
        { label: 'Afiliados', icon: 'fi fi-rr-users-alt', route: '/affiliates', permission: 'affiliates.list' },
      ],
    },
    {
      title: 'CARE',
      items: [
        { label: 'Gestión de Casos', icon: 'fi fi-rr-folder-open', route: '/cases', permission: 'cases.list' },
      ],
    },
    {
      title: 'COMPLY',
      items: [
        { label: 'Auditoría', icon: 'fi fi-rr-search', route: '/audit', permission: 'audit.list' },
      ],
    },
    {
      title: 'ADMIN',
      items: [
        { label: 'Usuarios', icon: 'fi fi-rr-users', route: '/users', permission: 'users.list' },
        { label: 'Regionales', icon: 'fi fi-rr-marker', route: '/regionals', permission: 'regionals.list' },
      ],
    },
  ];

  constructor(public auth: AuthService) {}

  ngOnInit(): void {
    this.auth.refreshUser();
  }

  get filteredGroups(): NavGroup[] {
    return this.navGroups
      .filter((g) => !g.onlyRole || this.auth.hasRole(g.onlyRole))
      .map((g) => ({
        ...g,
        items: g.items.filter((i) => !i.permission || this.auth.hasPermission(i.permission)),
      }))
      .filter((g) => g.items.length > 0);
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  logout(): void {
    this.auth.logout();
    window.location.href = '/login';
  }
}
