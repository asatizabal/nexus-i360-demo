<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Models\Affiliate;
use App\Services\AIService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AIController extends Controller
{
    public function __construct(private AIService $aiService) {}

    /**
     * Triage symptoms — classify urgency level.
     */
    public function triage(Request $request): JsonResponse
    {
        $request->validate([
            'symptoms' => 'required|string|max:2000',
        ]);

        $affiliate = Affiliate::find($request->user()->affiliate_id);
        $result = $this->aiService->triageSymptoms($request->symptoms, $affiliate);

        return $this->success($result, 'Triaje completado.');
    }

    /**
     * Classify a PQRD text.
     */
    public function classifyPqrd(Request $request): JsonResponse
    {
        $request->validate([
            'subject' => 'required|string|max:200',
            'description' => 'required|string|max:5000',
        ]);

        $result = $this->aiService->classifyPqrd($request->subject, $request->description);

        return $this->success($result, 'Clasificación completada.');
    }

    /**
     * Get clinical status explanation.
     */
    public function explainStatus(Request $request): JsonResponse
    {
        $affiliate = Affiliate::findOrFail($request->user()->affiliate_id);

        $context = [
            'conditions' => \App\Models\Authorization::where('affiliate_id', $affiliate->id)
                ->where('status', 'approved')
                ->pluck('diagnosis_description')->toArray(),
            'medications' => \App\Models\Dispensation::where('affiliate_id', $affiliate->id)
                ->whereIn('status', ['pending', 'dispensed'])
                ->pluck('medication_name')->toArray(),
            'appointments' => \App\Models\Appointment::where('affiliate_document', $affiliate->document_number)
                ->whereIn('status', ['scheduled', 'confirmed'])
                ->where('scheduled_at', '>=', now())
                ->limit(5)
                ->pluck('specialty')->toArray(),
        ];

        $explanation = $this->aiService->explainClinicalStatus($affiliate, $context);

        return $this->success(['explanation' => $explanation]);
    }

    /**
     * Predict risk score.
     */
    public function predictRisk(Request $request): JsonResponse
    {
        $affiliate = Affiliate::findOrFail($request->user()->affiliate_id);

        $context = [
            'diagnoses' => \App\Models\Authorization::where('affiliate_id', $affiliate->id)
                ->where('status', 'approved')
                ->pluck('diagnosis_description')->toArray(),
            'medications' => \App\Models\Dispensation::where('affiliate_id', $affiliate->id)
                ->whereIn('status', ['pending', 'dispensed'])
                ->pluck('medication_name')->toArray(),
            'pending_authorizations' => \App\Models\Authorization::where('affiliate_id', $affiliate->id)
                ->where('status', 'pending')->count(),
            'upcoming_appointments' => \App\Models\Appointment::where('affiliate_document', $affiliate->document_number)
                ->whereIn('status', ['scheduled', 'confirmed'])
                ->where('scheduled_at', '>=', now())->count(),
        ];

        $risk = $this->aiService->predictRisk($affiliate, $context);

        return $this->success($risk, 'Predicción de riesgo completada.');
    }
}
