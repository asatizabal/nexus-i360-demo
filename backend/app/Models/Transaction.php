<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transaction extends Model
{
    protected $fillable = [
        'reference',
        'helppiu_session_id',
        'type',
        'status',
        'amount',
        'currency',
        'description',
        'affiliate_id',
        'affiliate_name',
        'affiliate_document',
        'authorization_number',
        'payment_method',
        'helppiu_response',
        'webhook_received_at',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'helppiu_response' => 'array',
            'webhook_received_at' => 'datetime',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
