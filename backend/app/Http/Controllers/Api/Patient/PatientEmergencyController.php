<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Models\Provider;
use App\Services\AIService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PatientEmergencyController extends Controller
{
    public function __construct(private AIService $aiService) {}

    public function triage(Request $request): JsonResponse
    {
        $request->validate([
            'symptoms' => 'required|string|max:1000',
            'city' => 'nullable|string|max:100',
        ]);

        $user = $request->user();
        $affiliate = $user->affiliate;
        $city = $request->city ?? $affiliate->city ?? 'Bogota';

        try {
            $triageResult = $this->aiService->triageSymptoms($request->symptoms, $affiliate);
        } catch (\Throwable $e) {
            $triageResult = [
                'level' => 'urgencias',
                'severity' => 7,
                'recommendation' => 'No fue posible evaluar con IA. Por seguridad acude al servicio de urgencias mas cercano.',
                'specialties' => ['Urgencias'],
            ];
        }

        $emergencyProviders = Provider::where('is_active', true)
            ->where('city', 'like', "%{$city}%")
            ->whereIn('type', ['hospital', 'clinica', 'ips'])
            ->select('id', 'name', 'city', 'contact_phone', 'contact_email', 'type')
            ->limit(5)
            ->get();

        return $this->success([
            'triage' => $triageResult,
            'emergency_line' => '123',
            'nearby_providers' => $emergencyProviders,
            'patient_city' => $city,
        ]);
    }
}
