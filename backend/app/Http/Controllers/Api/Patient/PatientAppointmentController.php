<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PatientAppointmentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $affiliateId = $request->user()->affiliate_id;

        $query = Appointment::where('affiliate_id', $affiliateId)
            ->with('provider:id,name,city')
            ->latest('scheduled_at');

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filter === 'upcoming') {
            $query->whereIn('status', ['scheduled', 'confirmed'])
                ->where('scheduled_at', '>=', now());
        }

        return $this->paginated($query->paginate(15));
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'type' => 'required|in:consulta,control,procedimiento,laboratorio',
            'specialty' => 'required|string|max:100',
            'preferred_date' => 'required|date|after:today',
            'provider_id' => 'nullable|exists:providers,id',
            'notes' => 'nullable|string|max:500',
        ]);

        $user = $request->user();
        $affiliate = $user->affiliate;

        $appointment = Appointment::create([
            'affiliate_id' => $affiliate->id,
            'affiliate_name' => "{$affiliate->first_name} {$affiliate->last_name}",
            'affiliate_document' => "{$affiliate->document_type} {$affiliate->document_number}",
            'provider_id' => $request->provider_id,
            'type' => $request->type,
            'specialty' => $request->specialty,
            'scheduled_at' => $request->preferred_date,
            'status' => 'scheduled',
            'notes' => $request->notes,
            'created_by' => $user->id,
        ]);

        return $this->success($appointment->load('provider:id,name,city'), 'Cita solicitada exitosamente.', 201);
    }

    public function cancel(Request $request, int $id): JsonResponse
    {
        $appointment = Appointment::where('affiliate_id', $request->user()->affiliate_id)
            ->whereIn('status', ['scheduled', 'confirmed'])
            ->findOrFail($id);

        $appointment->update(['status' => 'cancelled']);

        return $this->success($appointment, 'Cita cancelada.');
    }

    public function reschedule(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'preferred_date' => 'required|date|after:today',
        ]);

        $appointment = Appointment::where('affiliate_id', $request->user()->affiliate_id)
            ->whereIn('status', ['scheduled', 'confirmed'])
            ->findOrFail($id);

        $appointment->update([
            'scheduled_at' => $request->preferred_date,
            'status' => 'scheduled',
            'notes' => ($appointment->notes ? $appointment->notes . ' | ' : '') . 'Reprogramada por paciente.',
        ]);

        return $this->success($appointment, 'Cita reprogramada.');
    }
}
