<?php

namespace Database\Seeders;

use App\Models\Affiliate;
use App\Models\Appointment;
use App\Models\Authorization;
use App\Models\Dispensation;
use App\Models\PatientAlert;
use App\Models\PatientWallet;
use App\Models\Pqrd;
use App\Models\Provider;
use App\Models\WalletAuthorization;
use App\Models\WalletTransaction;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class PatientTestDataSeeder extends Seeder
{
    public function run(): void
    {
        $affiliate = Affiliate::find(1);
        if (!$affiliate) {
            $this->command->error('Affiliate ID=1 not found');
            return;
        }

        $affiliateId = $affiliate->id;
        $providers = Provider::where('is_active', true)->limit(5)->pluck('id')->toArray();

        $this->seedAuthorizations($affiliateId, $affiliate, $providers);
        $this->seedDispensations($affiliateId, $providers);
        $this->seedAppointments($affiliateId, $affiliate, $providers);
        $this->seedWallet($affiliateId);
        $this->seedAlerts($affiliateId);
        $this->seedPqrds($affiliateId, $affiliate);

        $this->command->info("Datos simulados creados para {$affiliate->first_name} {$affiliate->last_name} (ID={$affiliateId})");
    }

    private function seedAuthorizations(int $affiliateId, Affiliate $affiliate, array $providers): void
    {
        $auths = [
            [
                'code' => 'AUT-' . strtoupper(Str::random(8)),
                'affiliate_id' => $affiliateId,
                'affiliate_name' => "{$affiliate->first_name} {$affiliate->last_name}",
                'affiliate_document' => "{$affiliate->document_type} {$affiliate->document_number}",
                'type' => 'consulta',
                'service_description' => 'Consulta especializada Cardiologia',
                'diagnosis_code' => 'I10',
                'diagnosis_description' => 'Hipertension esencial (primaria)',
                'provider_id' => $providers[0] ?? null,
                'status' => 'approved',
                'authorized_at' => Carbon::now()->subDays(15),
                'expires_at' => Carbon::now()->addDays(75),
                'notes' => 'Control trimestral por HTA',
                'created_by' => 1,
            ],
            [
                'code' => 'AUT-' . strtoupper(Str::random(8)),
                'affiliate_id' => $affiliateId,
                'affiliate_name' => "{$affiliate->first_name} {$affiliate->last_name}",
                'affiliate_document' => "{$affiliate->document_type} {$affiliate->document_number}",
                'type' => 'laboratorio',
                'service_description' => 'Perfil lipidico completo + Hemoglobina glicosilada',
                'diagnosis_code' => 'E11',
                'diagnosis_description' => 'Diabetes mellitus tipo 2',
                'provider_id' => $providers[1] ?? null,
                'status' => 'approved',
                'authorized_at' => Carbon::now()->subDays(5),
                'expires_at' => Carbon::now()->addDays(25),
                'notes' => 'Control metabolico semestral',
                'created_by' => 1,
            ],
            [
                'code' => 'AUT-' . strtoupper(Str::random(8)),
                'affiliate_id' => $affiliateId,
                'affiliate_name' => "{$affiliate->first_name} {$affiliate->last_name}",
                'affiliate_document' => "{$affiliate->document_type} {$affiliate->document_number}",
                'type' => 'procedimiento',
                'service_description' => 'Ecocardiograma transtoracico',
                'diagnosis_code' => 'I25',
                'diagnosis_description' => 'Enfermedad isquemica cronica del corazon',
                'provider_id' => $providers[2] ?? null,
                'status' => 'pending',
                'authorized_at' => null,
                'expires_at' => null,
                'notes' => 'Solicitada por cardiologo tratante',
                'created_by' => 1,
            ],
            [
                'code' => 'AUT-' . strtoupper(Str::random(8)),
                'affiliate_id' => $affiliateId,
                'affiliate_name' => "{$affiliate->first_name} {$affiliate->last_name}",
                'affiliate_document' => "{$affiliate->document_type} {$affiliate->document_number}",
                'type' => 'medicamento',
                'service_description' => 'Insulina Glargina 100UI/mL pluma precargada',
                'diagnosis_code' => 'E11',
                'diagnosis_description' => 'Diabetes mellitus tipo 2',
                'provider_id' => $providers[3] ?? null,
                'status' => 'denied',
                'authorized_at' => null,
                'expires_at' => null,
                'notes' => 'Requiere concepto de endocrinologia previo',
                'created_by' => 1,
            ],
            [
                'code' => 'AUT-' . strtoupper(Str::random(8)),
                'affiliate_id' => $affiliateId,
                'affiliate_name' => "{$affiliate->first_name} {$affiliate->last_name}",
                'affiliate_document' => "{$affiliate->document_type} {$affiliate->document_number}",
                'type' => 'consulta',
                'service_description' => 'Consulta Oftalmologia - Fondo de ojo',
                'diagnosis_code' => 'E11',
                'diagnosis_description' => 'Diabetes mellitus tipo 2',
                'provider_id' => $providers[0] ?? null,
                'status' => 'expired',
                'authorized_at' => Carbon::now()->subDays(100),
                'expires_at' => Carbon::now()->subDays(10),
                'notes' => 'Vencida sin uso',
                'created_by' => 1,
            ],
        ];

        foreach ($auths as $auth) {
            Authorization::create($auth);
        }
    }

    private function seedDispensations(int $affiliateId, array $providers): void
    {
        $authApproved = Authorization::where('affiliate_id', $affiliateId)
            ->where('status', 'approved')->first();

        $dispensations = [
            [
                'authorization_id' => $authApproved?->id,
                'affiliate_id' => $affiliateId,
                'medication_name' => 'Losartan 50mg tableta',
                'medication_code' => 'C09CA01',
                'quantity' => 30,
                'provider_id' => $providers[3] ?? $providers[0],
                'status' => 'dispensed',
                'dispensed_at' => Carbon::now()->subDays(7),
                'notes' => 'Entrega mensual - tratamiento cronico HTA',
                'created_by' => 1,
            ],
            [
                'authorization_id' => $authApproved?->id,
                'affiliate_id' => $affiliateId,
                'medication_name' => 'Metformina 850mg tableta',
                'medication_code' => 'A10BA02',
                'quantity' => 60,
                'provider_id' => $providers[3] ?? $providers[0],
                'status' => 'dispensed',
                'dispensed_at' => Carbon::now()->subDays(7),
                'notes' => 'Entrega bimestral - control glicemia',
                'created_by' => 1,
            ],
            [
                'authorization_id' => $authApproved?->id,
                'affiliate_id' => $affiliateId,
                'medication_name' => 'Atorvastatina 20mg tableta',
                'medication_code' => 'C10AA05',
                'quantity' => 30,
                'provider_id' => $providers[3] ?? $providers[0],
                'status' => 'pending',
                'dispensed_at' => null,
                'notes' => 'Pendiente entrega - farmacia sin stock',
                'created_by' => 1,
            ],
        ];

        foreach ($dispensations as $disp) {
            Dispensation::create($disp);
        }
    }

    private function seedAppointments(int $affiliateId, Affiliate $affiliate, array $providers): void
    {
        $appointments = [
            [
                'affiliate_id' => $affiliateId,
                'affiliate_name' => "{$affiliate->first_name} {$affiliate->last_name}",
                'affiliate_document' => "{$affiliate->document_type} {$affiliate->document_number}",
                'provider_id' => $providers[0] ?? null,
                'type' => 'consulta',
                'specialty' => 'Cardiologia',
                'scheduled_at' => Carbon::now()->addDays(5)->setHour(9)->setMinute(0),
                'status' => 'scheduled',
                'notes' => 'Control trimestral HTA - Dr. Rodriguez',
                'created_by' => 1,
            ],
            [
                'affiliate_id' => $affiliateId,
                'affiliate_name' => "{$affiliate->first_name} {$affiliate->last_name}",
                'affiliate_document' => "{$affiliate->document_type} {$affiliate->document_number}",
                'provider_id' => $providers[1] ?? null,
                'type' => 'laboratorio',
                'specialty' => 'Laboratorio Clinico',
                'scheduled_at' => Carbon::now()->addDays(3)->setHour(7)->setMinute(30),
                'status' => 'confirmed',
                'notes' => 'Ayuno 12 horas - Perfil lipidico + HbA1c',
                'created_by' => 1,
            ],
            [
                'affiliate_id' => $affiliateId,
                'affiliate_name' => "{$affiliate->first_name} {$affiliate->last_name}",
                'affiliate_document' => "{$affiliate->document_type} {$affiliate->document_number}",
                'provider_id' => $providers[0] ?? null,
                'type' => 'control',
                'specialty' => 'Medicina General',
                'scheduled_at' => Carbon::now()->addDays(12)->setHour(14)->setMinute(0),
                'status' => 'scheduled',
                'notes' => 'Control mensual programa cronico',
                'created_by' => 1,
            ],
            [
                'affiliate_id' => $affiliateId,
                'affiliate_name' => "{$affiliate->first_name} {$affiliate->last_name}",
                'affiliate_document' => "{$affiliate->document_type} {$affiliate->document_number}",
                'provider_id' => $providers[2] ?? null,
                'type' => 'consulta',
                'specialty' => 'Endocrinologia',
                'scheduled_at' => Carbon::now()->subDays(20)->setHour(10)->setMinute(30),
                'status' => 'completed',
                'notes' => 'Ajuste de dosis Metformina. Proxima cita en 3 meses.',
                'created_by' => 1,
            ],
        ];

        foreach ($appointments as $appt) {
            Appointment::create($appt);
        }
    }

    private function seedWallet(int $affiliateId): void
    {
        $wallet = PatientWallet::firstOrCreate(
            ['affiliate_id' => $affiliateId],
            ['balance_total' => 0]
        );

        $approvedAuths = Authorization::where('affiliate_id', $affiliateId)
            ->where('status', 'approved')->get();

        $amounts = [85000, 95000];
        foreach ($approvedAuths as $i => $auth) {
            $amount = $amounts[$i] ?? 75000;
            $wa = WalletAuthorization::create([
                'wallet_id' => $wallet->id,
                'authorization_id' => $auth->id,
                'service_type' => $auth->type,
                'amount_authorized' => $amount,
                'amount_used' => $i === 0 ? 25000 : 0,
                'status' => 'active',
                'qr_token' => Str::uuid()->toString(),
                'expires_at' => $auth->expires_at,
                'provider_id' => $auth->provider_id,
            ]);

            WalletTransaction::create([
                'wallet_authorization_id' => $wa->id,
                'type' => 'credit',
                'amount' => $amount,
                'description' => "Credito por autorizacion {$auth->code} ({$auth->service_description})",
                'provider_id' => $auth->provider_id,
            ]);

            if ($i === 0) {
                WalletTransaction::create([
                    'wallet_authorization_id' => $wa->id,
                    'type' => 'debit',
                    'amount' => 25000,
                    'description' => 'Copago consulta Cardiologia',
                    'provider_id' => $auth->provider_id,
                ]);
            }
        }

        $wallet->update(['balance_total' => 155000]);
    }

    private function seedAlerts(int $affiliateId): void
    {
        $alerts = [
            [
                'affiliate_id' => $affiliateId,
                'type' => 'medicamento',
                'title' => 'Medicamento pendiente de entrega',
                'message' => 'Tu Atorvastatina 20mg esta pendiente de entrega en farmacia. Acercate con tu documento.',
                'priority' => 'critical',
                'is_read' => false,
                'scheduled_at' => Carbon::now()->subHours(2),
            ],
            [
                'affiliate_id' => $affiliateId,
                'type' => 'cita',
                'title' => 'Cita de laboratorio en 3 dias',
                'message' => 'Recuerda tu cita de Laboratorio Clinico. Debes tener ayuno de 12 horas.',
                'priority' => 'critical',
                'is_read' => false,
                'scheduled_at' => Carbon::now()->subHours(1),
            ],
            [
                'affiliate_id' => $affiliateId,
                'type' => 'autorizacion',
                'title' => 'Autorizacion de ecocardiograma pendiente',
                'message' => 'Tu solicitud de Ecocardiograma transtoracico esta en revision. Te notificaremos cuando sea aprobada.',
                'priority' => 'warning',
                'is_read' => false,
                'scheduled_at' => Carbon::now()->subDays(1),
            ],
            [
                'affiliate_id' => $affiliateId,
                'type' => 'riesgo',
                'title' => 'Control de presion arterial',
                'message' => 'Recuerda medir tu presion arterial diariamente y registrar los valores para tu proxima cita con Cardiologia.',
                'priority' => 'warning',
                'is_read' => false,
                'scheduled_at' => Carbon::now()->subDays(2),
            ],
            [
                'affiliate_id' => $affiliateId,
                'type' => 'general',
                'title' => 'Credito recibido en Wallet',
                'message' => 'Se ha acreditado $95.000 COP en tu Wallet de Salud por la autorizacion de laboratorios aprobada.',
                'priority' => 'info',
                'is_read' => true,
                'scheduled_at' => Carbon::now()->subDays(5),
            ],
        ];

        foreach ($alerts as $alert) {
            PatientAlert::create($alert);
        }
    }

    private function seedPqrds(int $affiliateId, Affiliate $affiliate): void
    {
        $pqrds = [
            [
                'ticket_number' => 'PQRD-' . strtoupper(Str::random(8)),
                'affiliate_id' => $affiliateId,
                'affiliate_name' => "{$affiliate->first_name} {$affiliate->last_name}",
                'affiliate_document' => "{$affiliate->document_type} {$affiliate->document_number}",
                'type' => 'peticion',
                'category' => 'autorizaciones',
                'subject' => 'Agilizar autorizacion de ecocardiograma',
                'description' => 'Solicito respetuosamente que agilicen la aprobacion de mi ecocardiograma transtoracico ya que mi cardiologo la requiere con urgencia para evaluar funcion ventricular.',
                'priority' => 'alta',
                'status' => 'open',
                'due_at' => Carbon::now()->addDays(12),
                'created_by' => null,
            ],
            [
                'ticket_number' => 'PQRD-' . strtoupper(Str::random(8)),
                'affiliate_id' => $affiliateId,
                'affiliate_name' => "{$affiliate->first_name} {$affiliate->last_name}",
                'affiliate_document' => "{$affiliate->document_type} {$affiliate->document_number}",
                'type' => 'queja',
                'category' => 'medicamentos',
                'subject' => 'Demora en entrega de Atorvastatina',
                'description' => 'La farmacia no ha tenido disponibilidad de Atorvastatina 20mg desde hace 10 dias. Necesito mi medicamento para el colesterol.',
                'priority' => 'media',
                'status' => 'resolved',
                'resolution' => 'Se gestionó con farmacia alterna. Medicamento disponible para recogida en Cruz Verde sede Norte.',
                'resolved_at' => Carbon::now()->subDays(2),
                'due_at' => Carbon::now()->subDays(3),
                'created_by' => null,
            ],
        ];

        foreach ($pqrds as $pqrd) {
            Pqrd::create($pqrd);
        }
    }
}
