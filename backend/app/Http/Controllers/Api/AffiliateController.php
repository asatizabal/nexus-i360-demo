<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Affiliate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AffiliateController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Affiliate::with('regional');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('first_name', 'like', "%{$search}%")
                  ->orWhere('last_name', 'like', "%{$search}%")
                  ->orWhere('document_number', 'like', "%{$search}%");
            });
        }

        if ($request->filled('regime')) {
            $query->where('eps_regime', $request->input('regime'));
        }

        $affiliates = $query->orderBy('last_name')
            ->paginate($request->input('per_page', 20));

        return $this->paginated($affiliates);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'document_type' => 'required|in:CC,TI,CE,PA,RC',
            'document_number' => 'required|string|max:20|unique:affiliates,document_number',
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'birth_date' => 'nullable|date',
            'gender' => 'nullable|in:M,F',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email',
            'address' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:100',
            'department' => 'nullable|string|max:100',
            'eps_regime' => 'required|in:contributivo,subsidiado',
            'category' => 'nullable|in:A,B,C',
            'regional_id' => 'nullable|exists:regionals,id',
        ]);

        return $this->created(Affiliate::create($data)->load('regional'));
    }

    public function show(Affiliate $affiliate): JsonResponse
    {
        return $this->success($affiliate->load('regional'));
    }

    public function update(Request $request, Affiliate $affiliate): JsonResponse
    {
        $data = $request->validate([
            'document_type' => 'sometimes|in:CC,TI,CE,PA,RC',
            'document_number' => ['sometimes', 'string', 'max:20', Rule::unique('affiliates')->ignore($affiliate->id)],
            'first_name' => 'sometimes|string|max:100',
            'last_name' => 'sometimes|string|max:100',
            'birth_date' => 'nullable|date',
            'gender' => 'nullable|in:M,F',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email',
            'address' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:100',
            'department' => 'nullable|string|max:100',
            'eps_regime' => 'sometimes|in:contributivo,subsidiado',
            'category' => 'nullable|in:A,B,C',
            'regional_id' => 'nullable|exists:regionals,id',
            'is_active' => 'sometimes|boolean',
        ]);

        $affiliate->update($data);

        return $this->success($affiliate->load('regional'));
    }

    public function destroy(Affiliate $affiliate): JsonResponse
    {
        $affiliate->delete();
        return $this->noContent('Afiliado eliminado.');
    }
}
