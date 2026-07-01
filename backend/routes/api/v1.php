<?php

use App\Http\Controllers\Api\AppointmentController;
use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\AffiliateController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AuthorizationController;
use App\Http\Controllers\Api\CaseRecordController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DispensationController;
use App\Http\Controllers\Api\PayoutController;
use App\Http\Controllers\Api\PqrdController;
use App\Http\Controllers\Api\ProviderController;
use App\Http\Controllers\Api\ProviderPaymentController;
use App\Http\Controllers\Api\ProviderPortalController;
use App\Http\Controllers\Api\RegionalController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\WebhookController;
use App\Http\Controllers\Api\Patient\PatientAuthController;
use App\Http\Controllers\Api\Patient\PatientDashboardController;
use App\Http\Controllers\Api\Patient\PatientAuthorizationController;
use App\Http\Controllers\Api\Patient\PatientPqrdController;
use App\Http\Controllers\Api\Patient\PatientWalletController;
use App\Http\Controllers\Api\Patient\PatientAlertController;
use App\Http\Controllers\Api\Patient\PatientAppointmentController;
use App\Http\Controllers\Api\Patient\PatientMedicationController;
use App\Http\Controllers\Api\Patient\PatientServiceController;
use App\Http\Controllers\Api\Patient\PatientEmergencyController;
use App\Http\Controllers\Api\Patient\PatientChatController;
use App\Http\Controllers\Api\Patient\AIController;
use Illuminate\Support\Facades\Route;

// ── Públicas ──
Route::post('/auth/login', [AuthController::class, 'login']);

// ── Portal Paciente: Públicas ──
Route::prefix('patient')->group(function () {
    Route::post('/register', [PatientAuthController::class, 'register']);
    Route::post('/login', [PatientAuthController::class, 'login']);
});

// ── Webhooks (sin auth, verificación HMAC) ──
Route::post('/webhooks/helppiu', [WebhookController::class, 'helppiu']);

// ── Autenticadas ──
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])
        ->middleware('permission:dashboard.view');

    // KPIs semáforo semanal
    Route::get('/kpis', [ReportController::class, 'kpis'])
        ->middleware('permission:kpis.view');

    // Reportes
    Route::get('/reports/summary', [ReportController::class, 'summary'])
        ->middleware('permission:reports.view');

    // Usuarios
    Route::apiResource('users', UserController::class)
        ->middleware('permission:users.list');

    // Regionales
    Route::apiResource('regionals', RegionalController::class)
        ->middleware('permission:regionals.list');

    // Prestadores (IPS)
    Route::apiResource('providers', ProviderController::class)
        ->middleware('permission:providers.list');

    // Afiliados
    Route::apiResource('affiliates', AffiliateController::class)
        ->middleware('permission:affiliates.list');

    // Autorizaciones médicas
    Route::apiResource('authorizations', AuthorizationController::class)
        ->middleware('permission:authorizations.list');
    Route::get('/affiliates/{affiliateId}/wallet', [AuthorizationController::class, 'walletForAffiliate'])
        ->middleware('permission:authorizations.list');

    // Dispensaciones de medicamentos
    Route::apiResource('dispensations', DispensationController::class)
        ->middleware('permission:dispensations.list');

    // PQRD
    Route::apiResource('pqrds', PqrdController::class)
        ->middleware('permission:pqrds.list');

    // Citas
    Route::apiResource('appointments', AppointmentController::class)
        ->middleware('permission:appointments.list');

    // Gestión de Casos
    Route::apiResource('cases', CaseRecordController::class)
        ->middleware('permission:cases.list');
    Route::post('/cases/{caseRecord}/follow-ups', [CaseRecordController::class, 'addFollowUp'])
        ->middleware('permission:cases.edit');

    // Transacciones (Pay-in)
    Route::apiResource('transactions', TransactionController::class)
        ->only(['index', 'store', 'show'])
        ->middleware('permission:transactions.list');

    // Payouts (Pay-out)
    Route::get('/wallet/balance', [PayoutController::class, 'balance'])
        ->middleware('permission:wallet.view');
    Route::apiResource('payouts', PayoutController::class)
        ->only(['index', 'store', 'show'])
        ->middleware('permission:payouts.list');

    // Auditoría
    Route::apiResource('audit-logs', AuditLogController::class)
        ->only(['index', 'show'])
        ->middleware('permission:audit.list');

    // ── Portal Prestador (PS) ──
    Route::prefix('ps')->middleware('permission:ps.dashboard')->group(function () {
        Route::get('/dashboard', [ProviderPortalController::class, 'dashboard']);
        Route::get('/invoices', [ProviderPortalController::class, 'invoices']);
        Route::get('/payments', [ProviderPortalController::class, 'payments']);
        Route::get('/services', [ProviderPortalController::class, 'services']);
        Route::get('/reconciliation', [ProviderPortalController::class, 'reconciliation']);
    });

    // ── Gestión Pagos a Prestadores (Admin) ──
    Route::get('/provider-invoices/summary', [ProviderPaymentController::class, 'summary'])
        ->middleware('permission:provider-invoices.list');
    Route::apiResource('provider-invoices', ProviderPaymentController::class)
        ->only(['index', 'show', 'store'])
        ->middleware('permission:provider-invoices.list');
    Route::post('/provider-invoices/{providerInvoice}/approve', [ProviderPaymentController::class, 'approve'])
        ->middleware('permission:provider-invoices.pay');
    Route::post('/provider-invoices/{providerInvoice}/pay', [ProviderPaymentController::class, 'pay'])
        ->middleware('permission:provider-invoices.pay');

    // ── Portal Paciente: Autenticado ──
    Route::prefix('patient')->middleware('role:Paciente')->group(function () {
        Route::get('/me', [PatientAuthController::class, 'me']);
        Route::get('/dashboard', [PatientDashboardController::class, 'index']);

        // Autorizaciones
        Route::get('/authorizations', [PatientAuthorizationController::class, 'index']);
        Route::post('/authorizations', [PatientAuthorizationController::class, 'store']);
        Route::get('/authorizations/{id}', [PatientAuthorizationController::class, 'show']);
        Route::get('/authorizations/{id}/explain', [PatientAuthorizationController::class, 'explain']);

        // Citas
        Route::get('/appointments', [PatientAppointmentController::class, 'index']);
        Route::post('/appointments', [PatientAppointmentController::class, 'store']);
        Route::put('/appointments/{id}/cancel', [PatientAppointmentController::class, 'cancel']);
        Route::put('/appointments/{id}/reschedule', [PatientAppointmentController::class, 'reschedule']);

        // Medicamentos
        Route::get('/medications', [PatientMedicationController::class, 'index']);

        // Buscar Servicios (IPS)
        Route::get('/services', [PatientServiceController::class, 'index']);
        Route::get('/services/{id}', [PatientServiceController::class, 'show']);

        // Emergencias IA
        Route::post('/emergency/triage', [PatientEmergencyController::class, 'triage']);

        // Chat / Gestor de Caso
        Route::get('/chat/messages', [PatientChatController::class, 'messages']);
        Route::post('/chat/messages', [PatientChatController::class, 'send']);
        Route::post('/chat/ai', [PatientChatController::class, 'ai']);
        Route::get('/chat/case-manager', [PatientChatController::class, 'caseManager']);

        // PQRD
        Route::get('/pqrds', [PatientPqrdController::class, 'index']);
        Route::post('/pqrds', [PatientPqrdController::class, 'store']);
        Route::get('/pqrds/{id}', [PatientPqrdController::class, 'show']);

        // Wallet de Salud
        Route::get('/wallet', [PatientWalletController::class, 'index']);
        Route::get('/wallet/history', [PatientWalletController::class, 'history']);
        Route::get('/wallet/qr/{walletAuthorizationId}', [PatientWalletController::class, 'qr']);
        Route::post('/wallet/validate-token', [PatientWalletController::class, 'validateToken']);

        // Alertas
        Route::get('/alerts', [PatientAlertController::class, 'index']);
        Route::get('/alerts/unread-count', [PatientAlertController::class, 'unreadCount']);
        Route::put('/alerts/{id}/read', [PatientAlertController::class, 'markRead']);
        Route::put('/alerts/mark-all-read', [PatientAlertController::class, 'markAllRead']);

        // IA
        Route::post('/ai/triage', [AIController::class, 'triage']);
        Route::post('/ai/classify-pqrd', [AIController::class, 'classifyPqrd']);
        Route::post('/ai/explain-status', [AIController::class, 'explainStatus']);
        Route::post('/ai/predict-risk', [AIController::class, 'predictRisk']);
    });
});
