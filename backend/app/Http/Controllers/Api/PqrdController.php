<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Pqrd;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PqrdController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Pqrd::with('regional', 'assignee', 'creator');

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('type')) {
            $query->where('type', $request->input('type'));
        }
        if ($request->filled('priority')) {
            $query->where('priority', $request->input('priority'));
        }
        if ($request->filled('regional_id')) {
            $query->where('regional_id', $request->input('regional_id'));
        }
        if ($request->filled('search')) {
            $s = $request->input('search');
            $query->where(function ($q) use ($s) {
                $q->where('affiliate_name', 'like', "%{$s}%")
                  ->orWhere('ticket_number', 'like', "%{$s}%")
                  ->orWhere('subject', 'like', "%{$s}%");
            });
        }

        return $this->paginated(
            $query->orderByDesc('created_at')->paginate($request->input('per_page', 15))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'type' => 'required|in:peticion,queja,reclamo,denuncia,sugerencia',
            'category' => 'nullable|string|max:50',
            'affiliate_id' => 'nullable|string|max:30',
            'affiliate_name' => 'nullable|string|max:255',
            'affiliate_document' => 'nullable|string|max:20',
            'affiliate_email' => 'nullable|email',
            'affiliate_phone' => 'nullable|string|max:20',
            'subject' => 'required|string|max:255',
            'description' => 'required|string',
            'priority' => 'required|in:baja,media,alta,critica',
            'regional_id' => 'nullable|exists:regionals,id',
            'assigned_to' => 'nullable|exists:users,id',
        ]);

        $data['ticket_number'] = 'PQRD-' . strtoupper(Str::random(8));
        $data['status'] = 'open';
        $data['due_at'] = now()->addBusinessDays(15);
        $data['created_by'] = $request->user()->id;

        $pqrd = Pqrd::create($data);

        return $this->created($pqrd->load('regional', 'assignee'));
    }

    public function show(Pqrd $pqrd): JsonResponse
    {
        return $this->success($pqrd->load('regional', 'assignee', 'creator'));
    }

    public function update(Request $request, Pqrd $pqrd): JsonResponse
    {
        $data = $request->validate([
            'status' => 'sometimes|in:open,in_progress,resolved,closed,escalated',
            'priority' => 'sometimes|in:baja,media,alta,critica',
            'assigned_to' => 'nullable|exists:users,id',
            'resolution' => 'nullable|string',
        ]);

        if (isset($data['status']) && $data['status'] === 'resolved' && !$pqrd->resolved_at) {
            $data['resolved_at'] = now();
        }

        $pqrd->update($data);

        return $this->success($pqrd->load('regional', 'assignee'));
    }

    public function destroy(Pqrd $pqrd): JsonResponse
    {
        $pqrd->delete();
        return $this->noContent('PQRD eliminado.');
    }
}
