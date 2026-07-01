<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Provider extends Model
{
    protected $fillable = [
        'name',
        'nit',
        'type',
        'city',
        'bre_b_key',
        'bre_b_type',
        'contact_email',
        'contact_phone',
        'bank_name',
        'bank_account_number',
        'regional_id',
        'is_active',
        'kyc_verified',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'kyc_verified' => 'boolean',
        ];
    }

    public function regional(): BelongsTo
    {
        return $this->belongsTo(Regional::class);
    }

    public function payouts(): HasMany
    {
        return $this->hasMany(Payout::class);
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(ProviderInvoice::class);
    }
}
