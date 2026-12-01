<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->string('currency_symbol', 4)->default('S/')->change();
        });

        DB::table('services')
            ->where('currency_symbol', '€')
            ->update(['currency_symbol' => 'S/']);
    }

    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->string('currency_symbol', 4)->default('€')->change();
        });

        DB::table('services')
            ->where('currency_symbol', 'S/')
            ->update(['currency_symbol' => '€']);
    }
};
