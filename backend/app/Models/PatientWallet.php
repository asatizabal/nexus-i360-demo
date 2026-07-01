<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PatientWallet extends Model
{
    protected $fillable = ['affiliate_id', 'balance_total'];

    protected function casts(): array
    {
        return ['balance_total' => 'decimal:2'];
    }

    public function affiliate(): BelongsTo
    {
        return $this->belongsTo(Affiliate::class);
    }

    public function authorizations(): HasMany
    {
        return $this->hasMany(WalletAuthorization::class, 'wallet_id');
    }
}
