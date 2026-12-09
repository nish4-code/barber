<?php

use App\Models\Tenant;
use App\Services\TenantProvisioner;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        $provisioner = app(TenantProvisioner::class);

        Tenant::query()->each(function (Tenant $tenant) use ($provisioner): void {
            $provisioner->backfillMissingDefaults($tenant);
        });
    }

    public function down(): void {}
};
