<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WalletAuthorization extends Model
{
    protected $fillable = [
        'wallet_id', 'authorization_id', 'service_type',
        'amount_authorized', 'amount_used', 'status',
        'qr_token', 'expires_at', 'used_at', 'provider_id',
    ];

    protected function casts(): array
    {
        return [
            'amount_authorized' => 'decimal:2',
            'amount_used' => 'decimal:2',
            'expires_at' => 'datetime',
            'used_at' => 'datetime',
        ];
    }

    public function wallet(): BelongsTo
    {
        return $this->belongsTo(PatientWallet::class, 'wallet_id');
    }

    public function authorization(): BelongsTo
    {
        return $this->belongsTo(Authorization::class);
    }

    public function provider(): BelongsTo
    {
        return $this->belongsTo(Provider::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(WalletTransaction::class);
    }

    public function getRemainingAttribute(): float
    {
        return (float) $this->amount_authorized - (float) $this->amount_used;
    }
}
