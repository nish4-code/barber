<?php

namespace App\Enums;

enum UserRole: string
{
    case SuperAdmin = 'super_admin';
    case TenantAdmin = 'tenant_admin';
    case Staff = 'staff';

    public function isAdminPanel(): bool
    {
        return in_array($this, [self::SuperAdmin, self::TenantAdmin, self::Staff], true);
    }

    public function isSuperAdmin(): bool
    {
        return $this === self::SuperAdmin;
    }

    public function canManageTenant(): bool
    {
        return in_array($this, [self::SuperAdmin, self::TenantAdmin], true);
    }

    public function label(): string
    {
        return match ($this) {
            self::SuperAdmin => 'Super administrador',
            self::TenantAdmin => 'Administrador del negocio',
            self::Staff => 'Staff',
        };
    }
}
