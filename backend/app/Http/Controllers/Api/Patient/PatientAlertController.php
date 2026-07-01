<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Models\PatientAlert;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PatientAlertController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $affiliateId = $request->user()->affiliate_id;

        $alerts = PatientAlert::where('affiliate_id', $affiliateId)
            ->orderBy('is_read')
            ->latest()
            ->paginate(20);

        return $this->paginated($alerts);
    }

    public function markRead(Request $request, int $id): JsonResponse
    {
        $alert = PatientAlert::where('affiliate_id', $request->user()->affiliate_id)
            ->findOrFail($id);

        $alert->update(['is_read' => true]);

        return $this->success(null, 'Alerta marcada como leída.');
    }

    public function markAllRead(Request $request): JsonResponse
    {
        PatientAlert::where('affiliate_id', $request->user()->affiliate_id)
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return $this->success(null, 'Todas las alertas marcadas como leídas.');
    }

    public function unreadCount(Request $request): JsonResponse
    {
        $count = PatientAlert::where('affiliate_id', $request->user()->affiliate_id)
            ->where('is_read', false)
            ->count();

        return $this->success(['count' => $count]);
    }
}
