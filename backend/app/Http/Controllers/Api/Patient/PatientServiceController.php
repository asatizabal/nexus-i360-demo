<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Models\Provider;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PatientServiceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Provider::where('is_active', true);

        if ($request->filled('city')) {
            $query->where('city', 'like', "%{$request->city}%");
        }

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        if ($request->filled('q')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->q}%")
                  ->orWhere('city', 'like', "%{$request->q}%");
            });
        }

        $providers = $query->select('id', 'name', 'nit', 'type', 'city', 'contact_email', 'contact_phone')
            ->orderBy('name')
            ->paginate(20);

        return $this->paginated($providers);
    }

    public function show(int $id): JsonResponse
    {
        $provider = Provider::where('is_active', true)
            ->select('id', 'name', 'nit', 'type', 'city', 'contact_email', 'contact_phone')
            ->findOrFail($id);

        return $this->success($provider);
    }
}
