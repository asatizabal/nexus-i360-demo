<?php

namespace App\Services;

use App\Models\Affiliate;
use App\Models\Authorization;
use Illuminate\Support\Facades\Cache;
use OpenAI\Laravel\Facades\OpenAI;

class AIService
{
    private string $model;
    private int $maxTokens;
    private float $temperature;

    public function __construct()
    {
        $this->model = config('openai.model', 'gpt-4-turbo-preview');
        $this->maxTokens = config('openai.max_tokens', 1000);
        $this->temperature = config('openai.temperature', 0.7);
    }

    /**
     * Explica el estado clínico del paciente en lenguaje simple.
     */
    public function explainClinicalStatus(Affiliate $affiliate, array $context): string
    {
        $cacheKey = "ai_clinical_{$affiliate->id}";

        return Cache::remember($cacheKey, 3600, function () use ($affiliate, $context) {
            $prompt = $this->buildClinicalPrompt($affiliate, $context);
            return $this->chat($prompt);
        });
    }

    /**
     * Predice nivel de riesgo del paciente basado en su historial.
     */
    public function predictRisk(Affiliate $affiliate, array $context): array
    {
        $cacheKey = "ai_risk_{$affiliate->id}";

        return Cache::remember($cacheKey, 3600, function () use ($affiliate, $context) {
            $prompt = "Eres un asistente clínico de la EPS Nueva EPS en Colombia. Analiza el perfil del paciente y determina su nivel de riesgo.\n\n"
                . "Paciente: {$affiliate->full_name}, {$affiliate->gender}, nacido {$affiliate->birth_date->format('Y-m-d')}\n"
                . "Régimen: {$affiliate->eps_regime}, Categoría: {$affiliate->category}\n\n"
                . "Diagnósticos activos: " . json_encode($context['diagnoses'] ?? []) . "\n"
                . "Medicamentos: " . json_encode($context['medications'] ?? []) . "\n"
                . "Autorizaciones pendientes: " . ($context['pending_authorizations'] ?? 0) . "\n"
                . "Citas próximas: " . ($context['upcoming_appointments'] ?? 0) . "\n\n"
                . "Responde SOLO en JSON con este formato: {\"level\": \"bajo|medio|alto|critico\", \"score\": 0-100, \"factors\": [\"factor1\", \"factor2\"], \"recommendation\": \"texto breve\"}";

            $response = $this->chat($prompt);
            $cleaned = $this->cleanJsonResponse($response);

            try {
                return json_decode($cleaned, true) ?? ['level' => 'bajo', 'score' => 20, 'factors' => [], 'recommendation' => $response];
            } catch (\Throwable) {
                return ['level' => 'bajo', 'score' => 20, 'factors' => [], 'recommendation' => $response];
            }
        });
    }

    /**
     * Clasifica automáticamente una PQRD por tipo y prioridad.
     */
    public function classifyPqrd(string $subject, string $description): array
    {
        $prompt = "Eres un clasificador de PQRD para la EPS Nueva EPS en Colombia.\n\n"
            . "Asunto: {$subject}\nDescripción: {$description}\n\n"
            . "Clasifica esta solicitud. Responde SOLO en JSON:\n"
            . "{\"type\": \"peticion|queja|reclamo|denuncia|sugerencia\", \"category\": \"texto\", \"priority\": \"baja|media|alta|critica\", \"summary\": \"resumen en 1 línea\"}";

        $response = $this->chat($prompt);
        $cleaned = $this->cleanJsonResponse($response);

        try {
            return json_decode($cleaned, true) ?? ['type' => 'peticion', 'priority' => 'media', 'category' => 'general', 'summary' => $subject];
        } catch (\Throwable) {
            return ['type' => 'peticion', 'priority' => 'media', 'category' => 'general', 'summary' => $subject];
        }
    }

    /**
     * Explica el estado de una autorización médica en lenguaje simple.
     */
    public function explainAuthorization(Authorization $authorization): string
    {
        $cacheKey = "ai_auth_explain_{$authorization->id}_{$authorization->status}";

        return Cache::remember($cacheKey, 3600, function () use ($authorization) {
            $prompt = "Eres un asistente de la EPS Nueva EPS en Colombia. Explica al paciente el estado de su autorización médica de forma clara, empática y en español.\n\n"
                . "Tipo: {$authorization->type}\n"
                . "Servicio: {$authorization->service_description}\n"
                . "Diagnóstico: {$authorization->diagnosis_description} ({$authorization->diagnosis_code})\n"
                . "Estado: {$authorization->status}\n"
                . "Fecha autorización: " . ($authorization->authorized_at?->format('d/m/Y') ?? 'Pendiente') . "\n"
                . "Vence: " . ($authorization->expires_at?->format('d/m/Y') ?? 'No definido') . "\n"
                . "Notas: " . ($authorization->notes ?? 'Ninguna') . "\n\n"
                . "Explica en máximo 3 párrafos cortos: qué significa el estado, por qué está así, y qué debe hacer el paciente como próximo paso.";

            return $this->chat($prompt);
        });
    }

    /**
     * Genera alertas clínicas basadas en protocolos.
     */
    public function generateAlerts(Affiliate $affiliate, array $context): array
    {
        $prompt = "Eres un sistema de alertas clínicas de la EPS Nueva EPS. Genera alertas relevantes para este paciente.\n\n"
            . "Paciente: {$affiliate->full_name}, {$affiliate->gender}, nacido {$affiliate->birth_date->format('Y-m-d')}\n"
            . "Medicamentos activos: " . json_encode($context['medications'] ?? []) . "\n"
            . "Citas próximas: " . json_encode($context['appointments'] ?? []) . "\n"
            . "Autorizaciones por vencer: " . json_encode($context['expiring_auths'] ?? []) . "\n"
            . "Dispensaciones pendientes: " . json_encode($context['pending_dispensations'] ?? []) . "\n\n"
            . "Genera alertas. Responde SOLO en JSON array:\n"
            . "[{\"type\": \"medicamento|cita|vencimiento|riesgo\", \"title\": \"titulo\", \"message\": \"mensaje\", \"priority\": \"info|warning|critical\"}]";

        $response = $this->chat($prompt);
        $cleaned = $this->cleanJsonResponse($response);

        try {
            return json_decode($cleaned, true) ?? [];
        } catch (\Throwable) {
            return [];
        }
    }

    /**
     * Triaje de síntomas — clasifica nivel de atención.
     */
    public function triageSymptoms(string $symptoms, ?Affiliate $affiliate = null): array
    {
        $patientInfo = $affiliate
            ? "Paciente: {$affiliate->full_name}, {$affiliate->gender}, nacido {$affiliate->birth_date->format('Y-m-d')}\n"
            : '';

        $prompt = "Eres un sistema de triaje digital de la EPS Nueva EPS en Colombia. {$patientInfo}\n"
            . "Síntomas reportados: {$symptoms}\n\n"
            . "Clasifica el nivel de atención necesario. Responde SOLO en JSON:\n"
            . "{\"level\": \"urgencias|prioritaria|teleconsulta|programada\", \"severity\": 1-10, \"recommendation\": \"texto\", \"specialties\": [\"especialidad1\"]}";

        $response = $this->chat($prompt);
        $cleaned = $this->cleanJsonResponse($response);

        try {
            return json_decode($cleaned, true) ?? ['level' => 'programada', 'severity' => 3, 'recommendation' => $response, 'specialties' => []];
        } catch (\Throwable) {
            return ['level' => 'programada', 'severity' => 3, 'recommendation' => $response, 'specialties' => []];
        }
    }

    private function buildClinicalPrompt(Affiliate $affiliate, array $context): string
    {
        return "Eres un asistente de salud de la EPS Nueva EPS en Colombia. Explica al paciente su estado de salud actual en español, lenguaje simple y empático. NO uses terminología médica compleja.\n\n"
            . "Paciente: {$affiliate->full_name}, {$affiliate->gender}, nacido {$affiliate->birth_date->format('Y-m-d')}\n"
            . "Régimen: {$affiliate->eps_regime}\n\n"
            . "Condiciones activas: " . json_encode($context['conditions'] ?? []) . "\n"
            . "Medicamentos: " . json_encode($context['medications'] ?? []) . "\n"
            . "Próximas citas: " . json_encode($context['appointments'] ?? []) . "\n\n"
            . "Explica en máximo 4 párrafos cortos y claros su estado general, qué significan sus condiciones, para qué son sus medicamentos, y qué citas tiene pendientes.";
    }

    private function cleanJsonResponse(string $response): string
    {
        $response = trim($response);
        if (preg_match('/```(?:json)?\s*(.+?)\s*```/s', $response, $matches)) {
            return trim($matches[1]);
        }
        return $response;
    }

    private function chat(string $prompt): string
    {
        $response = OpenAI::chat()->create([
            'model' => $this->model,
            'messages' => [
                ['role' => 'system', 'content' => 'Eres un asistente de salud digital de Nueva EPS en Colombia. Responde siempre en español.'],
                ['role' => 'user', 'content' => $prompt],
            ],
            'max_tokens' => $this->maxTokens,
            'temperature' => $this->temperature,
        ]);

        return trim($response->choices[0]->message->content ?? '');
    }
}
