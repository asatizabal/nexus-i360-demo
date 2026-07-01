<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Models\Pqrd;
use App\Services\AIService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PatientPqrdController extends Controller
{
    public function __construct(private AIService $aiService) {}

    public function index(Request $request): JsonResponse
    {
        $affiliateDoc = $request->user()->document_number;

        $pqrds = Pqrd::where('affiliate_document', $affiliateDoc)
            ->latest()
            ->paginate(15);

        return $this->paginated($pqrds);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $pqrd = Pqrd::where('affiliate_document', $request->user()->document_number)
            ->findOrFail($id);

        return $this->success($pqrd);
    }

    /**
     * Create PQRD with AI auto-classification.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'subject' => 'required|string|max:200',
            'description' => 'required|string|max:5000',
            'attachments' => 'nullable|array|max:5',
            'attachments.*' => 'file|max:10240|mimes:jpg,jpeg,png,pdf,mp4,mp3,webm',
        ]);

        $user = $request->user();
        $affiliate = \App\Models\Affiliate::findOrFail($user->affiliate_id);

        // IA classification
        $classification = $this->aiService->classifyPqrd($request->subject, $request->description);

        // Handle file uploads
        $attachmentPaths = [];
        if ($request->hasFile('attachments')) {
            foreach ($request->file('attachments') as $file) {
                $attachmentPaths[] = $file->store('pqrd-attachments', 'public');
            }
        }

        $pqrd = Pqrd::create([
            'ticket_number' => 'PQRD-' . strtoupper(uniqid()),
            'type' => $classification['type'] ?? 'peticion',
            'category' => $classification['category'] ?? 'general',
            'affiliate_id' => $affiliate->id,
            'affiliate_name' => $affiliate->full_name,
            'affiliate_document' => $affiliate->document_number,
            'affiliate_email' => $user->email,
            'affiliate_phone' => $affiliate->phone,
            'subject' => $request->subject,
            'description' => $request->description,
            'attachments' => count($attachmentPaths) > 0 ? $attachmentPaths : null,
            'priority' => $classification['priority'] ?? 'media',
            'status' => 'open',
            'regional_id' => $affiliate->regional_id,
            'created_by' => $user->id,
        ]);

        return $this->created([
            'pqrd' => $pqrd,
            'ai_classification' => $classification,
        ], 'PQRD creada exitosamente. Tu ticket es: ' . $pqrd->ticket_number);
    }
}
