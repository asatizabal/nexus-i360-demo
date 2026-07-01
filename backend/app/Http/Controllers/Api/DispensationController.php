<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Dispensation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DispensationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Dispensation::with('authorization', 'provider', 'transaction', 'creator');

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('affiliate_id')) {
            $query->where('affiliate_id', $request->input('affiliate_id'));
        }

        return $this->paginated(
            $query->orderByDesc('created_at')->paginate($request->input('per_page', 15))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'authorization_id' => 'nullable|exists:authorizations,id',
            'affiliate_id' => 'required|string|max:30',
            'medication_name' => 'required|string|max:255',
            'medication_code' => 'nullable|string|max:30',
            'quantity' => 'required|integer|min:1',
            'provider_id' => 'nullable|exists:providers,id',
            'notes' => 'nullable|string',
        ]);

        $data['status'] = 'pending';
        $data['created_by'] = $request->user()->id;

        $dispensation = Dispensation::create($data);

        return $this->created($dispensation->load('authorization', 'provider'));
    }

    public function show(Dispensation $dispensation): JsonResponse
    {
        return $this->success($dispensation->load('authorization', 'provider', 'transaction', 'creator'));
    }

    public function update(Request $request, Dispensation $dispensation): JsonResponse
    {
        $data = $request->validate([
            'status' => 'sometimes|in:pending,dispensed,cancelled',
            'transaction_id' => 'nullable|exists:transactions,id',
            'notes' => 'nullable|string',
        ]);

        if (isset($data['status']) && $data['status'] === 'dispensed' && !$dispensation->dispensed_at) {
            $data['dispensed_at'] = now();
        }

        $dispensation->update($data);

        return $this->success($dispensation->load('authorization', 'provider'));
    }

    public function destroy(Dispensation $dispensation): JsonResponse
    {
        $dispensation->delete();
        return $this->noContent('Dispensación eliminada.');
    }
}
