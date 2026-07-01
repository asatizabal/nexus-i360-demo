<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Provider;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

use OpenApi\Attributes as OA;

class ProviderController extends Controller
{
    #[OA\Get(
        path: '/providers',
        summary: 'Listar prestadores (IPS)',
        security: [['sanctum' => []]],
        tags: ['Prestadores'],
        parameters: [
            new OA\Parameter(name: 'search', in: 'query', required: false, schema: new OA\Schema(type: 'string')),
            new OA\Parameter(name: 'regional_id', in: 'query', required: false, schema: new OA\Schema(type: 'integer')),
            new OA\Parameter(name: 'per_page', in: 'query', required: false, schema: new OA\Schema(type: 'integer', default: 15)),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Lista paginada de prestadores'),
        ]
    )]
    public function index(Request $request): JsonResponse
    {
        $query = Provider::with('regional');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('nit', 'like', "%{$search}%");
            });
        }

        if ($request->filled('regional_id')) {
            $query->where('regional_id', $request->input('regional_id'));
        }

        $providers = $query->orderBy('name')
            ->paginate($request->input('per_page', 15));

        return $this->paginated($providers);
    }

    #[OA\Post(
        path: '/providers',
        summary: 'Crear prestador',
        security: [['sanctum' => []]],
        tags: ['Prestadores'],
        responses: [
            new OA\Response(response: 201, description: 'Prestador creado'),
            new OA\Response(response: 422, description: 'Error de validación'),
        ]
    )]
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'nit' => 'required|string|max:20|unique:providers,nit',
            'type' => 'nullable|string|max:50',
            'city' => 'nullable|string|max:100',
            'bre_b_key' => 'nullable|string|max:255',
            'bre_b_type' => 'nullable|in:celular,cedula,nit,clave_alfanumerica',
            'contact_email' => 'nullable|email',
            'contact_phone' => 'nullable|string|max:20',
            'bank_name' => 'nullable|string|max:100',
            'bank_account_number' => 'nullable|string|max:50',
            'regional_id' => 'nullable|exists:regionals,id',
        ]);

        $provider = Provider::create($data);

        return $this->created($provider->load('regional'));
    }

    public function show(Provider $provider): JsonResponse
    {
        return $this->success($provider->load('regional'));
    }

    public function update(Request $request, Provider $provider): JsonResponse
    {
        $data = $request->validate([
            'name' => 'sometimes|string|max:255',
            'nit' => ['sometimes', 'string', 'max:20', Rule::unique('providers')->ignore($provider->id)],
            'type' => 'nullable|string|max:50',
            'city' => 'nullable|string|max:100',
            'bre_b_key' => 'nullable|string|max:255',
            'bre_b_type' => 'nullable|in:celular,cedula,nit,clave_alfanumerica',
            'contact_email' => 'nullable|email',
            'contact_phone' => 'nullable|string|max:20',
            'bank_name' => 'nullable|string|max:100',
            'bank_account_number' => 'nullable|string|max:50',
            'regional_id' => 'nullable|exists:regionals,id',
            'is_active' => 'sometimes|boolean',
            'kyc_verified' => 'sometimes|boolean',
        ]);

        $provider->update($data);

        return $this->success($provider->load('regional'));
    }

    public function destroy(Provider $provider): JsonResponse
    {
        $provider->update(['is_active' => false]);

        return $this->noContent('Prestador desactivado.');
    }
}
