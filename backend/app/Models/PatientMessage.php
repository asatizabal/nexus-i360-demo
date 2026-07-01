<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PatientMessage extends Model
{
    protected $fillable = [
        'affiliate_id',
        'case_manager_id',
        'message',
        'type',
        'is_from_patient',
        'read_at',
    ];

    protected $casts = [
        'is_from_patient' => 'boolean',
        'read_at' => 'datetime',
    ];

    public function affiliate(): BelongsTo
    {
        return $this->belongsTo(Affiliate::class);
    }

    public function caseManager(): BelongsTo
    {
        return $this->belongsTo(User::class, 'case_manager_id');
    }
}
