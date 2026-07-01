<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PatientAlert extends Model
{
    protected $fillable = [
        'affiliate_id', 'type', 'title', 'message', 'priority',
        'is_read', 'related_model_type', 'related_model_id', 'scheduled_at',
    ];

    protected function casts(): array
    {
        return [
            'is_read' => 'boolean',
            'scheduled_at' => 'datetime',
        ];
    }

    public function affiliate(): BelongsTo
    {
        return $this->belongsTo(Affiliate::class);
    }
}
