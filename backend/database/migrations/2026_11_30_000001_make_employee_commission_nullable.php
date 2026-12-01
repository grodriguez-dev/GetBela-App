<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Los estilistas independientes no manejan comisión de equipo.
     */
    public function up(): void
    {
        Schema::table('employees', function (Blueprint $table) {
            $table->decimal('commission_percentage', 5, 2)
                ->nullable()
                ->default(null)
                ->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('employees')
            ->whereNull('commission_percentage')
            ->update(['commission_percentage' => 0]);

        Schema::table('employees', function (Blueprint $table) {
            $table->decimal('commission_percentage', 5, 2)
                ->nullable(false)
                ->default(0.00)
                ->change();
        });
    }
};
