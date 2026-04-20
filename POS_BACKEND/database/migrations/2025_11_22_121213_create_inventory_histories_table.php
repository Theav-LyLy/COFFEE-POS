<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventory_histories', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('inventory_id');
            $table->enum('type', ['Added', 'Restocked', 'Used']);
            $table->decimal('quantity', 10, 2);
            $table->string('unit')->nullable();
            $table->decimal('price', 10, 2);
            $table->decimal('total_price', 12, 2);
            $table->string('supplier')->nullable();
            $table->time('time')->default(DB::raw('CURRENT_TIME')); 
            $table->date('date')->default(DB::raw('CURRENT_DATE')); 
            $table->timestamps();
            
            $table->foreign('inventory_id')->references('inventory_id')->on('inventories')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_histories');
    }
};
