<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AppointmentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Appointment::with('provider', 'creator');

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('affiliate_id')) {
            $query->where('affiliate_id', $request->input('affiliate_id'));
        }
        if ($request->filled('provider_id')) {
            $query->where('provider_id', $request->input('provider_id'));
        }
        if ($request->filled('date_from')) {
            $query->where('scheduled_at', '>=', $request->input('date_from'));
        }
        if ($request->filled('date_to')) {
            $query->where('scheduled_at', '<=', $request->input('date_to'));
        }

        return $this->paginated(
            $query->orderBy('scheduled_at')->paginate($request->input('per_page', 15))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'affiliate_id' => 'required|string|max:30',
            'affiliate_name' => 'required|string|max:255',
            'affiliate_document' => 'nullable|string|max:20',
            'provider_id' => 'nullable|exists:providers,id',
            'type' => 'required|in:consulta,control,procedimiento,laboratorio',
            'specialty' => 'nullable|string|max:80',
            'scheduled_at' => 'required|date|after:now',
            'notes' => 'nullable|string',
        ]);

        $data['status'] = 'scheduled';
        $data['created_by'] = $request->user()->id;

        $appointment = Appointment::create($data);

        return $this->created($appointment->load('provider'));
    }

    public function show(Appointment $appointment): JsonResponse
    {
        return $this->success($appointment->load('provider', 'creator'));
    }

    public function update(Request $request, Appointment $appointment): JsonResponse
    {
        $data = $request->validate([
            'status' => 'sometimes|in:scheduled,confirmed,completed,cancelled,no_show',
            'scheduled_at' => 'sometimes|date',
            'provider_id' => 'nullable|exists:providers,id',
            'notes' => 'nullable|string',
        ]);

        $appointment->update($data);

        return $this->success($appointment->load('provider'));
    }

    public function destroy(Appointment $appointment): JsonResponse
    {
        $appointment->delete();
        return $this->noContent('Cita eliminada.');
    }
}
