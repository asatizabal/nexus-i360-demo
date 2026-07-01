<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Models\Affiliate;
use App\Models\Appointment;
use App\Models\Authorization;
use App\Models\Dispensation;
use App\Models\PatientWallet;
use App\Models\PatientAlert;
use App\Services\AIService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PatientDashboardController extends Controller
{
    public function __construct(private AIService $aiService) {}

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $affiliate = Affiliate::findOrFail($user->affiliate_id);
        $affiliateId = $affiliate->id;
        $affiliateDoc = $affiliate->document_number;

        // Active conditions (from approved authorizations with diagnoses)
        $conditions = Authorization::where('affiliate_id', $affiliateId)
            ->where('status', 'approved')
            ->whereNotNull('diagnosis_code')
            ->select('diagnosis_code', 'diagnosis_description', 'type', 'service_description')
            ->distinct()
            ->get();

        // Current medications
        $medications = Dispensation::where('affiliate_id', $affiliateId)
            ->whereIn('status', ['pending', 'dispensed'])
            ->select('medication_name', 'medication_code', 'quantity', 'status', 'dispensed_at')
            ->latest()
            ->limit(10)
            ->get();

        // Upcoming appointments
        $appointments = Appointment::where('affiliate_document', $affiliateDoc)
            ->whereIn('status', ['scheduled', 'confirmed'])
            ->where('scheduled_at', '>=', now())
            ->orderBy('scheduled_at')
            ->with('provider:id,name,city')
            ->limit(5)
            ->get();

        // Wallet balance
        $wallet = PatientWallet::where('affiliate_id', $affiliateId)->first();

        // Unread alerts count
        $unreadAlerts = PatientAlert::where('affiliate_id', $affiliateId)
            ->where('is_read', false)->count();

        // Pending authorizations
        $pendingAuths = Authorization::where('affiliate_id', $affiliateId)
            ->where('status', 'pending')->count();

        // Build IA context
        $context = [
            'conditions' => $conditions->pluck('diagnosis_description')->toArray(),
            'medications' => $medications->pluck('medication_name')->toArray(),
            'appointments' => $appointments->map(fn ($a) => "{$a->specialty} - {$a->scheduled_at->format('d/m/Y H:i')}")->toArray(),
        ];

        // IA explanation + risk (cached per patient 1h, graceful degradation)
        try {
            $aiExplanation = $this->aiService->explainClinicalStatus($affiliate, $context);
        } catch (\Throwable $e) {
            $aiExplanation = 'Servicio de IA no disponible temporalmente.';
        }
        try {
            $riskPrediction = $this->aiService->predictRisk($affiliate, [
                'diagnoses' => $conditions->pluck('diagnosis_description')->toArray(),
                'medications' => $medications->pluck('medication_name')->toArray(),
                'pending_authorizations' => $pendingAuths,
                'upcoming_appointments' => $appointments->count(),
            ]);
        } catch (\Throwable $e) {
            $riskPrediction = ['level' => 'desconocido', 'score' => 0, 'factors' => [], 'recommendation' => 'Servicio de IA no disponible.'];
        }

        return $this->success([
            'affiliate' => [
                'name' => $affiliate->full_name,
                'document' => "{$affiliate->document_type} {$affiliate->document_number}",
                'regime' => $affiliate->eps_regime,
                'category' => $affiliate->category,
            ],
            'conditions' => $conditions,
            'medications' => $medications,
            'appointments' => $appointments,
            'wallet' => [
                'balance' => $wallet?->balance_total ?? 0,
                'active_authorizations' => $wallet?->authorizations()->where('status', 'active')->count() ?? 0,
            ],
            'alerts' => [
                'unread_count' => $unreadAlerts,
            ],
            'pending_authorizations' => $pendingAuths,
            'ai' => [
                'clinical_explanation' => $aiExplanation,
                'risk' => $riskPrediction,
            ],
        ]);
    }
}
