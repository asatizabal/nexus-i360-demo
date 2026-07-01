<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Models\PatientMessage;
use App\Models\User;
use App\Services\AIService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PatientChatController extends Controller
{
    public function __construct(private AIService $aiService) {}

    public function messages(Request $request): JsonResponse
    {
        $affiliateId = $request->user()->affiliate_id;

        $messages = PatientMessage::where('affiliate_id', $affiliateId)
            ->latest()
            ->paginate(30);

        return $this->paginated($messages);
    }

    public function send(Request $request): JsonResponse
    {
        $request->validate([
            'message' => 'required|string|max:2000',
        ]);

        $affiliateId = $request->user()->affiliate_id;

        $msg = PatientMessage::create([
            'affiliate_id' => $affiliateId,
            'message' => $request->message,
            'type' => 'text',
            'is_from_patient' => true,
        ]);

        return $this->success($msg, 'Mensaje enviado.', 201);
    }

    public function ai(Request $request): JsonResponse
    {
        $request->validate([
            'question' => 'required|string|max:1000',
        ]);

        $affiliateId = $request->user()->affiliate_id;
        $affiliate = $request->user()->affiliate;

        PatientMessage::create([
            'affiliate_id' => $affiliateId,
            'message' => $request->question,
            'type' => 'text',
            'is_from_patient' => true,
        ]);

        try {
            $prompt = "Eres un asistente virtual de Nueva EPS (Colombia). Responde de forma clara y breve en espanol. "
                . "El paciente es {$affiliate->first_name} {$affiliate->last_name}, regimen {$affiliate->eps_regime}, categoria {$affiliate->category}. "
                . "Responde solo preguntas sobre: copagos, cuotas moderadoras, autorizaciones, citas, medicamentos, urgencias, PQRD, derechos del paciente. "
                . "Si la pregunta requiere atencion medica urgente, indica llamar al 123. "
                . "Si requiere gestion humana, responde que puede escalar a su gestor de caso. "
                . "Pregunta del paciente: {$request->question}";

            $response = \OpenAI\Laravel\Facades\OpenAI::chat()->create([
                'model' => config('openai.model', 'gpt-4-turbo-preview'),
                'messages' => [['role' => 'user', 'content' => $prompt]],
                'max_tokens' => 500,
                'temperature' => 0.6,
            ]);

            $aiText = $response->choices[0]->message->content;
        } catch (\Throwable $e) {
            $aiText = 'Lo siento, el asistente virtual no esta disponible en este momento. Puedes escalar tu consulta a tu gestor de caso usando el boton "Hablar con gestor".';
        }

        $aiMsg = PatientMessage::create([
            'affiliate_id' => $affiliateId,
            'message' => $aiText,
            'type' => 'ai_response',
            'is_from_patient' => false,
        ]);

        return $this->success($aiMsg);
    }

    public function caseManager(Request $request): JsonResponse
    {
        $manager = User::role('Gestor de Caso')->first();

        if (!$manager) {
            return $this->success([
                'available' => false,
                'message' => 'No hay gestores disponibles en este momento.',
            ]);
        }

        return $this->success([
            'available' => true,
            'name' => $manager->name,
            'email' => $manager->email,
        ]);
    }
}
