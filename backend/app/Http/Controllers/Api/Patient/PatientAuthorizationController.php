<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Models\Authorization;
use App\Services\AIService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PatientAuthorizationController extends Controller
{
    public function __construct(private AIService $aiService) {}

    public function index(Request $request): JsonResponse
    {
        $affiliateId = $request->user()->affiliate_id;

        $query = Authorization::where('affiliate_id', $affiliateId)
            ->with('provider:id,name,city')
            ->latest();

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $authorizations = $query->paginate(15);

        return $this->paginated($authorizations);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $authorization = Authorization::where('affiliate_id', $request->user()->affiliate_id)
            ->with('provider:id,name,city')
            ->findOrFail($id);

        return $this->success($authorization);
    }

    /**
     * Patient files a new authorization request.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'type' => 'required|in:consulta,procedimiento,hospitalizacion,medicamento,laboratorio',
            'service_description' => 'required|string|max:500',
            'diagnosis_code' => 'nullable|string|max:10',
            'diagnosis_description' => 'nullable|string|max:255',
            'provider_id' => 'nullable|exists:providers,id',
            'notes' => 'nullable|string|max:1000',
        ]);

        $user = $request->user();
        $affiliate = $user->affiliate;

        $authorization = Authorization::create([
            'code' => 'AUT-' . strtoupper(Str::random(8)),
            'affiliate_id' => $affiliate->id,
            'affiliate_name' => "{$affiliate->first_name} {$affiliate->last_name}",
            'affiliate_document' => "{$affiliate->document_type} {$affiliate->document_number}",
            'type' => $request->type,
            'service_description' => $request->service_description,
            'diagnosis_code' => $request->diagnosis_code,
            'diagnosis_description' => $request->diagnosis_description,
            'provider_id' => $request->provider_id,
            'status' => 'pending',
            'notes' => $request->notes,
            'created_by' => $user->id,
        ]);

        return $this->success($authorization->load('provider:id,name,city'), 'Autorización radicada exitosamente.', 201);
    }

    /**
     * IA explains the authorization status in simple language.
     */
    public function explain(Request $request, int $id): JsonResponse
    {
        $authorization = Authorization::where('affiliate_id', $request->user()->affiliate_id)
            ->findOrFail($id);

        $explanation = $this->aiService->explainAuthorization($authorization);

        return $this->success([
            'authorization_id' => $authorization->id,
            'status' => $authorization->status,
            'explanation' => $explanation,
        ]);
    }
}
