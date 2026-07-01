<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Models\Dispensation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PatientMedicationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $affiliateId = $request->user()->affiliate_id;

        $dispensations = Dispensation::where('affiliate_id', $affiliateId)
            ->with('provider:id,name,city')
            ->latest('dispensed_at')
            ->get();

        $active = $dispensations->filter(fn ($d) => in_array($d->status, ['dispensed', 'pending']));
        $history = $dispensations->filter(fn ($d) => $d->status === 'cancelled');

        $grouped = $active->groupBy('medication_name')->map(function ($items, $name) {
            $latest = $items->sortByDesc('dispensed_at')->first();
            return [
                'medication_name' => $name,
                'medication_code' => $latest->medication_code,
                'quantity' => $latest->quantity,
                'status' => $latest->status,
                'last_dispensed_at' => $latest->dispensed_at,
                'next_pickup_estimate' => $latest->dispensed_at
                    ? $latest->dispensed_at->addDays($latest->quantity)
                    : null,
                'provider' => $latest->provider,
                'total_deliveries' => $items->where('status', 'dispensed')->count(),
                'notes' => $latest->notes,
            ];
        })->values();

        return $this->success([
            'active_medications' => $grouped,
            'pending_count' => $active->where('status', 'pending')->count(),
            'history' => $history->values(),
        ]);
    }
}
