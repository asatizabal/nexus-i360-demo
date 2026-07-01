<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Permisos
        $permissions = [
            // Dashboard
            'dashboard.view',
            // Usuarios
            'users.list', 'users.create', 'users.edit', 'users.delete',
            // Regionales
            'regionals.list', 'regionals.create', 'regionals.edit',
            // Prestadores (IPS)
            'providers.list', 'providers.create', 'providers.edit', 'providers.delete',
            // Afiliados
            'affiliates.list', 'affiliates.create', 'affiliates.edit', 'affiliates.delete',
            // Transacciones (Pay-in)
            'transactions.list', 'transactions.create', 'transactions.view',
            // Payouts (Pay-out)
            'payouts.list', 'payouts.create', 'payouts.view',
            // Balance / Wallet
            'wallet.view',
            // Reportes
            'reports.view', 'reports.export',
            // Autorizaciones
            'authorizations.list', 'authorizations.create', 'authorizations.edit', 'authorizations.view',
            // Dispensaciones
            'dispensations.list', 'dispensations.create', 'dispensations.edit', 'dispensations.view',
            // PQRD
            'pqrds.list', 'pqrds.create', 'pqrds.edit', 'pqrds.view',
            // Citas
            'appointments.list', 'appointments.create', 'appointments.edit', 'appointments.view',
            // Gestión de casos
            'cases.list', 'cases.create', 'cases.edit', 'cases.view', 'cases.escalate',
            // Auditoría
            'audit.list', 'audit.view',
            // KPIs
            'kpis.view',
            // Portal Prestador (PS)
            'ps.dashboard', 'ps.invoices', 'ps.payments', 'ps.services', 'ps.reports',
            // Gestión Pagos a Prestadores
            'provider-invoices.list', 'provider-invoices.create', 'provider-invoices.pay',
            // Portal Paciente
            'patient.dashboard', 'patient.authorizations', 'patient.pqrds',
            'patient.wallet', 'patient.alerts', 'patient.medications',
            'patient.appointments', 'patient.chat', 'patient.emergencies', 'patient.services',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }

        // Roles con permisos
        $roles = [
            'Interventor' => $permissions, // Acceso total
            'PMO' => [
                'dashboard.view', 'kpis.view',
                'users.list', 'users.create', 'users.edit',
                'regionals.list', 'regionals.create', 'regionals.edit',
                'providers.list', 'providers.create', 'providers.edit',
                'affiliates.list', 'affiliates.create', 'affiliates.edit',
                'transactions.list', 'transactions.create', 'transactions.view',
                'payouts.list', 'payouts.create', 'payouts.view',
                'wallet.view',
                'reports.view', 'reports.export',
                'authorizations.list', 'authorizations.create', 'authorizations.edit', 'authorizations.view',
                'dispensations.list', 'dispensations.create', 'dispensations.edit', 'dispensations.view',
                'pqrds.list', 'pqrds.create', 'pqrds.edit', 'pqrds.view',
                'appointments.list', 'appointments.create', 'appointments.edit', 'appointments.view',
                'cases.list', 'cases.create', 'cases.edit', 'cases.view', 'cases.escalate',
                'audit.list', 'audit.view',
                'provider-invoices.list', 'provider-invoices.create', 'provider-invoices.pay',
            ],
            'Director Regional' => [
                'dashboard.view', 'kpis.view',
                'users.list',
                'providers.list', 'providers.create', 'providers.edit',
                'affiliates.list',
                'transactions.list', 'transactions.view',
                'payouts.list', 'payouts.view',
                'reports.view',
                'authorizations.list', 'authorizations.view',
                'dispensations.list', 'dispensations.view',
                'pqrds.list', 'pqrds.view',
                'appointments.list', 'appointments.view',
                'cases.list', 'cases.view',
            ],
            'Gestor de Caso' => [
                'dashboard.view',
                'providers.list',
                'affiliates.list', 'affiliates.create', 'affiliates.edit',
                'transactions.list', 'transactions.create', 'transactions.view',
                'authorizations.list', 'authorizations.create', 'authorizations.edit', 'authorizations.view',
                'dispensations.list', 'dispensations.create', 'dispensations.edit', 'dispensations.view',
                'pqrds.list', 'pqrds.create', 'pqrds.edit', 'pqrds.view',
                'appointments.list', 'appointments.create', 'appointments.edit', 'appointments.view',
                'cases.list', 'cases.create', 'cases.edit', 'cases.view', 'cases.escalate',
            ],
            'Auditor' => [
                'dashboard.view', 'kpis.view',
                'users.list',
                'providers.list',
                'affiliates.list',
                'transactions.list', 'transactions.view',
                'payouts.list', 'payouts.view',
                'wallet.view',
                'reports.view', 'reports.export',
                'authorizations.list', 'authorizations.view',
                'dispensations.list', 'dispensations.view',
                'pqrds.list', 'pqrds.view',
                'appointments.list', 'appointments.view',
                'cases.list', 'cases.view',
                'audit.list', 'audit.view',
            ],
            'Analista' => [
                'dashboard.view', 'kpis.view',
                'providers.list',
                'affiliates.list',
                'transactions.list', 'transactions.view',
                'payouts.list', 'payouts.view',
                'reports.view',
                'authorizations.list', 'authorizations.view',
                'pqrds.list', 'pqrds.view',
                'cases.list', 'cases.view',
            ],
            'IPS' => [
                'ps.dashboard', 'ps.invoices', 'ps.payments', 'ps.services', 'ps.reports',
            ],
            'Paciente' => [
                'patient.dashboard', 'patient.authorizations', 'patient.pqrds',
                'patient.wallet', 'patient.alerts', 'patient.medications',
                'patient.appointments', 'patient.chat', 'patient.emergencies', 'patient.services',
            ],
        ];

        foreach ($roles as $roleName => $rolePermissions) {
            $role = Role::firstOrCreate(['name' => $roleName, 'guard_name' => 'web']);
            $role->syncPermissions($rolePermissions);
        }
    }
}
