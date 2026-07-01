<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Pqrd extends Model
{
    protected $table = 'pqrds';

    protected $fillable = [
        'ticket_number',
        'type',
        'category',
        'affiliate_id',
        'affiliate_name',
        'affiliate_document',
        'affiliate_email',
        'affiliate_phone',
        'subject',
        'description',
        'attachments',
        'priority',
        'status',
        'regional_id',
        'assigned_to',
        'resolution',
        'resolved_at',
        'due_at',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'resolved_at' => 'datetime',
            'due_at' => 'datetime',
            'attachments' => 'array',
        ];
    }

    public function regional(): BelongsTo
    {
        return $this->belongsTo(Regional::class);
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
