<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class InventoryHistory extends Model
{
    use HasFactory;

    protected $primaryKey = 'id';

    protected $fillable = [
        'inventory_id',
        'type',
        'quantity',
        'price',
        'total_price',
        'supplier',
        'time',
        'date',
    ];

    public function inventory()
    {
        return $this->belongsTo(Inventory::class, 'inventory_id', 'inventory_id');
    }
}
