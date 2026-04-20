<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class Inventory extends Model
{
    use HasFactory;

    protected $primaryKey = 'inventory_id';

    protected $fillable = [
        'user_id',
        'inventory_name',
        'current_stock',
        'unit',
        'price',
        'total_price',
        'status',
        'supplier',
        'time',
        'last_restocked',
        'isDeleted'
    ];

    // Update status based on current_stock
    public function updateStatus()
    {
        if ($this->current_stock <= 0) {
            $this->status = 'Out of Stock';
        } elseif ($this->current_stock < 10) {
            $this->status = 'Critical';
        } elseif ($this->current_stock < 50) {
            $this->status = 'Low';
        } else {
            $this->status = 'Normal';
        }
        $this->save();
    }

    public function histories()
    {
        return $this->hasMany(InventoryHistory::class, 'inventory_id', 'inventory_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
