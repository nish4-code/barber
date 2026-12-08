<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('customers', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('tenant_id')->constrained()->cascadeOnDelete();
            $table->string('name', 120);
            $table->string('phone', 30);
            $table->string('phone_normalized', 30);
            $table->string('email', 160)->nullable();
            $table->text('notes')->nullable();
            $table->boolean('is_vip')->default(false);
            $table->unique(['tenant_id', 'phone_normalized']);
            $table->timestamps();
        });

        Schema::table('bookings', function (Blueprint $table): void {
            $table->foreignUlid('customer_id')->nullable()->after('service_id')->constrained()->nullOnDelete();
            $table->decimal('original_price', 8, 2)->nullable()->after('notes');
            $table->unsignedTinyInteger('discount_percent')->default(0)->after('original_price');
            $table->decimal('discount_amount', 8, 2)->default(0)->after('discount_percent');
            $table->decimal('final_price', 8, 2)->nullable()->after('discount_amount');
            $table->string('discount_reason', 120)->nullable()->after('final_price');
        });

        Schema::table('shop_settings', function (Blueprint $table): void {
            $table->unsignedSmallInteger('loyalty_visits_threshold')->default(5)->after('slot_interval_minutes');
            $table->unsignedTinyInteger('loyalty_discount_percent')->default(10)->after('loyalty_visits_threshold');
        });
    }

    public function down(): void
    {
        Schema::table('shop_settings', function (Blueprint $table): void {
            $table->dropColumn(['loyalty_visits_threshold', 'loyalty_discount_percent']);
        });

        Schema::table('bookings', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('customer_id');
            $table->dropColumn([
                'original_price',
                'discount_percent',
                'discount_amount',
                'final_price',
                'discount_reason',
            ]);
        });

        Schema::dropIfExists('customers');
    }
};
