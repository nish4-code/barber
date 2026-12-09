<?php

namespace Database\Seeders;

use App\Enums\TenantStatus;
use App\Enums\UserRole;
use App\Models\Tenant;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'super@barberflow.test'],
            [
                'tenant_id' => null,
                'role' => UserRole::SuperAdmin,
                'name' => 'Super Administrador',
                'password' => 'password',
                'is_admin' => true,
            ],
        );

        $tenant = Tenant::query()->updateOrCreate(
            ['slug' => 'atelier-lumiere'],
            [
                'name' => 'Atelier Lumière',
                'status' => TenantStatus::Active,
                'plan' => 'pro',
            ],
        );

        app(TenantContext::class)->set($tenant);

        User::withoutGlobalScopes()->updateOrCreate(
            ['email' => 'admin@salon.test'],
            [
                'tenant_id' => $tenant->id,
                'role' => UserRole::TenantAdmin,
                'name' => 'Directora del Salón',
                'role_title' => 'Directora / Estilista principal',
                'password' => 'password',
                'is_admin' => true,
            ],
        );

        $this->call([
            ShopSettingSeeder::class,
            ServiceSeeder::class,
            AmbiencePointSeeder::class,
            NavLinkSeeder::class,
            TestimonialSeeder::class,
            PortfolioItemSeeder::class,
            BusinessHourSeeder::class,
        ]);
    }
}
