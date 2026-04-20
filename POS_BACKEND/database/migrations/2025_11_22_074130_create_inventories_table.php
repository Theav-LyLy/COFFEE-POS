<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventories', function (Blueprint $table) {
            $table->id('inventory_id');
            $table->unsignedBigInteger('user_id');
            $table->string('inventory_name');
            $table->decimal('current_stock', 10, 2)->default(0);
            $table->string('unit')->nullable();
            $table->decimal('price', 10, 2)->default(0);
            $table->decimal('total_price', 12, 2)->default(0);
            $table->enum('status', ['Normal', 'Low', 'Critical', 'Out of Stock'])->default('normal');
            $table->string('supplier')->nullable();
            $table->time('time')->default(DB::raw('CURRENT_TIME'));
            $table->date('last_restocked')->default(DB::raw('CURRENT_DATE'));
            $table->boolean('isDeleted')->default(0);
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventories');
    }
};
