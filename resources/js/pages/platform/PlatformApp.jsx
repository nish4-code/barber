import { useCallback, useEffect, useState } from 'react';
import {
    Building2,
    CalendarCheck,
    ChevronDown,
    ExternalLink,
    Eye,
    EyeOff,
    FileBarChart2,
    FileText,
    LoaderCircle,
    LogOut,
    Lock,
    Mail,
    Megaphone,
    Moon,
    Plus,
    ReceiptText,
    RefreshCcw,
    ShieldCheck,
    Sparkle,
    Sun,
    Trash2,
    TrendingUp,
    Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import { Toaster } from '@/components/ui/sonner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TooltipProvider } from '@/components/ui/tooltip';
import { apiDelete, apiGet, apiPost, apiPut } from '@/lib/api';
import { PlatformAnnouncements } from '@/pages/platform/PlatformAnnouncements';
import { PlatformReports } from '@/pages/platform/PlatformReports';
import { TenantDetail } from '@/pages/platform/TenantDetail';

const themeStorageKey = 'barber-platform-theme';

const readStoredTheme = () => {
    if (typeof window === 'undefined') {
        return 'dark';
    }

    return window.localStorage.getItem(themeStorageKey) === 'light' ? 'light' : 'dark';
};

const platformSections = [
    { id: 'businesses', label: 'Negocios', icon: Building2 },
    { id: 'reports', label: 'Reportes', icon: FileBarChart2 },
    { id: 'announcements', label: 'Comunicados', icon: Megaphone },
];

const darkPaletteKeys = ['classic', 'noir', 'obsidian', 'emerald', 'crimson', 'cyber'];
const lightPaletteKeys = ['blush', 'sage', 'terracotta', 'cobalt', 'lavender', 'matcha'];

const onboardingPresets = [
    { value: 'classic', label: 'Cobre clásico', primary: '#ff7a2e', accent: '#c4552f', bg: '#1a120e' },
    { value: 'noir', label: 'Noir azulado', primary: '#5aa9c9', accent: '#3f6f8f', bg: '#0b0f14' },
    { value: 'obsidian', label: 'Obsidiana y oro', primary: '#d4af37', accent: '#9e7b1c', bg: '#0e0d0b' },
    { value: 'emerald', label: 'Esmeralda nocturna', primary: '#34d399', accent: '#0f9468', bg: '#091410' },
    { value: 'crimson', label: 'Burdeos y carmesí', primary: '#e11d48', accent: '#9f1239', bg: '#140b0e' },
    { value: 'cyber', label: 'Grafito y lima', primary: '#a3e635', accent: '#65a30d', bg: '#101113' },
    { value: 'blush', label: 'Rosa empolvado', primary: '#a85f72', accent: '#9c5567', bg: '#f7f1f3' },
    { value: 'sage', label: 'Salvia botánica', primary: '#5f7d5a', accent: '#486244', bg: '#f2f5f0' },
    { value: 'terracotta', label: 'Arena y terracota', primary: '#b85334', accent: '#8f3c23', bg: '#f6efe8' },
    { value: 'cobalt', label: 'Porcelana y cobalto', primary: '#2563eb', accent: '#1d4ed8', bg: '#f4f6fa' },
    { value: 'lavender', label: 'Lila y ciruela', primary: '#7e4ea3', accent: '#5f377d', bg: '#f6f3f9' },
    { value: 'matcha', label: 'Washi y matcha', primary: '#3d5a45', accent: '#283d2e', bg: '#f5f2eb' },
];

const onboardingDesigns = [
    { value: 'barber', label: 'Barbería clásica' },
    { value: 'salon', label: 'Salón editorial' },
    { value: 'minimal', label: 'Minimal nórdico' },
    { value: 'bold', label: 'Bold urbano' },
    { value: 'editorial', label: 'Revista editorial' },
    { value: 'bento', label: 'Bento moderno' },
    { value: 'vintage', label: 'Atelier vintage' },
    { value: 'split', label: 'Split galería' },
    { value: 'zen', label: 'Zen botánico' },
    { value: 'brutalist', label: 'Neo-brutalista' },
    { value: 'glass', label: 'Glass nocturno' },
    { value: 'retro', label: 'Retro setentero' },
    { value: 'gallery', label: 'Galería de portafolio' },
    { value: 'horizon', label: 'Franjas panorámicas' },
];

const defaultPaletteByDesign = {
    barber: 'classic',
    salon: 'blush',
    minimal: 'sage',
    bold: 'noir',
    editorial: 'terracotta',
    bento: 'cobalt',
    vintage: 'obsidian',
    split: 'emerald',
    zen: 'matcha',
    brutalist: 'cyber',
    glass: 'crimson',
    retro: 'lavender',
    gallery: 'blush',
    horizon: 'classic',
};

const palettesByDesign = {
    barber: darkPaletteKeys,
    bold: darkPaletteKeys,
    vintage: darkPaletteKeys,
    split: darkPaletteKeys,
    brutalist: darkPaletteKeys,
    glass: darkPaletteKeys,
    horizon: darkPaletteKeys,
    retro: lightPaletteKeys,
    gallery: lightPaletteKeys,
    salon: lightPaletteKeys,
    minimal: lightPaletteKeys,
    editorial: lightPaletteKeys,
    bento: lightPaletteKeys,
    zen: lightPaletteKeys,
};

const loginHighlights = [
    { icon: Building2, text: 'Crea y administra todos los negocios' },
    { icon: TrendingUp, text: 'Reportes consolidados en tiempo real' },
    { icon: CalendarCheck, text: 'Reservas y clientes bajo control' },
];

const emptyTenantForm = {
    name: '',
    slug: '',
    status: 'active',
    plan: 'starter',
    billing_amount: '',
    billing_currency: 'S/',
    custom_domain: '',
    design: 'barber',
    theme_preset: 'classic',
    primary_color: '#ff7a2e',
    accent_color: '#c4552f',
    admin_name: '',
    admin_email: '',
    admin_password: '',
};

const emptyUserForm = {
    name: '',
    email: '',
    password: '',
    role: 'staff',
};

const normalizeDomain = (value) => (value.trim() === '' ? null : value.trim());

function FullscreenLoader() {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <LoaderCircle className="text-primary size-6 animate-spin" />
        </div>
    );
}

function PlatformLogin({ onLoggedIn }) {
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [errorMessage, setErrorMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const submitLogin = async (event) => {
        event.preventDefault();
        setIsSubmitting(true);
        setErrorMessage('');

        try {
            const payload = await apiPost('/api/v1/admin/login', credentials);
            onLoggedIn(payload.data);
        } catch (error) {
            setErrorMessage(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
            <div className="relative hidden overflow-hidden lg:block">
                <img src="/images/salon-hero.jpg" alt="" className="absolute inset-0 size-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/30" />
                <div className="relative flex h-full flex-col justify-between p-12 text-white">
                    <div className="flex items-center gap-2.5">
                        <Sparkle className="size-6 fill-[#d26a3d] text-[#d26a3d]" strokeWidth={1.5} />
                        <span className="text-lg font-semibold tracking-tight">BarberFlow · Plataforma</span>
                    </div>
                    <div className="max-w-md">
                        <h2 className="text-4xl leading-tight font-semibold tracking-tight">
                            Todos tus negocios, un solo panel de control.
                        </h2>
                        <ul className="mt-8 grid gap-4">
                            {loginHighlights.map((item) => (
                                <li key={item.text} className="flex items-center gap-3 text-sm text-white/80">
                                    <span className="flex size-9 items-center justify-center rounded-md bg-white/10 backdrop-blur">
                                        <item.icon className="size-4 text-[#e98a58]" />
                                    </span>
                                    {item.text}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            <div className="relative flex items-center justify-center p-6 sm:p-10">
                <div className="from-primary/10 pointer-events-none absolute inset-0 bg-gradient-to-br via-transparent to-transparent lg:hidden" />
                <div className="relative w-full max-w-sm">
                    <div className="mb-8 flex items-center gap-2.5 lg:hidden">
                        <Sparkle className="text-primary size-6 fill-current" strokeWidth={1.5} />
                        <span className="text-lg font-semibold tracking-tight">BarberFlow · Plataforma</span>
                    </div>

                    <div className="mb-8 grid gap-2">
                        <h1 className="text-3xl font-semibold tracking-tight">Acceso de plataforma</h1>
                        <p className="text-muted-foreground text-sm">
                            Inicia sesión como super administrador para gestionar los negocios.
                        </p>
                    </div>

                    <form onSubmit={submitLogin} className="grid gap-5">
                        <div className="grid gap-2">
                            <Label htmlFor="platform-email">Correo electrónico</Label>
                            <div className="relative">
                                <Mail className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                <Input
                                    id="platform-email"
                                    type="email"
                                    autoComplete="email"
                                    className="h-11 pl-10"
                                    placeholder="super@barberflow.test"
                                    required
                                    value={credentials.email}
                                    onChange={(event) =>
                                        setCredentials((previous) => ({ ...previous, email: event.target.value }))
                                    }
                                />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="platform-password">Contraseña</Label>
                            <div className="relative">
                                <Lock className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                <Input
                                    id="platform-password"
                                    type={isPasswordVisible ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    className="h-11 pr-11 pl-10"
                                    placeholder="Tu contraseña"
                                    required
                                    value={credentials.password}
                                    onChange={(event) =>
                                        setCredentials((previous) => ({ ...previous, password: event.target.value }))
                                    }
                                />
                                <button
                                    type="button"
                                    onClick={() => setIsPasswordVisible((previous) => !previous)}
                                    aria-label={isPasswordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                    className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0 transition-colors"
                                >
                                    {isPasswordVisible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                </button>
                            </div>
                        </div>

                        {errorMessage && (
                            <p
                                role="alert"
                                className="border-destructive/40 bg-destructive/10 text-destructive rounded-md border px-3 py-2.5 text-sm"
                            >
                                {errorMessage}
                            </p>
                        )}

                        <Button type="submit" size="lg" className="h-11 w-full" disabled={isSubmitting}>
                            {isSubmitting && <LoaderCircle className="animate-spin" />}
                            Iniciar sesión
                        </Button>
                    </form>

                    <p className="text-muted-foreground mt-8 text-center text-xs">
                        Acceso restringido al equipo de plataforma.
                    </p>
                </div>
            </div>
        </div>
    );
}

function TenantDialog({ open, tenant, onClose, onSaved }) {
    const isEditing = Boolean(tenant);
    const [form, setForm] = useState(emptyTenantForm);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!open) {
            return;
        }

        const design = tenant?.theme?.design ?? 'barber';
        const compatiblePalettes = palettesByDesign[design] ?? ['classic'];
        const requestedPalette = tenant?.theme?.preset;
        const paletteIsCompatible = Boolean(requestedPalette && compatiblePalettes.includes(requestedPalette));
        const presetKey = paletteIsCompatible
            ? requestedPalette
            : defaultPaletteByDesign[design] ?? compatiblePalettes[0];
        const presetDefaults = onboardingPresets.find((item) => item.value === presetKey) ?? onboardingPresets[0];

        setForm(
            tenant
                ? {
                      name: tenant.name ?? '',
                      slug: tenant.slug ?? '',
                      status: tenant.status ?? 'active',
                      plan: tenant.plan ?? 'starter',
                      billing_amount:
                          tenant.billing_amount !== null && tenant.billing_amount !== undefined
                              ? String(tenant.billing_amount)
                              : '',
                      billing_currency: tenant.billing_currency ?? 'S/',
                      custom_domain: tenant.custom_domain ?? '',
                      design,
                      theme_preset: presetKey,
                      primary_color: paletteIsCompatible
                          ? tenant.theme?.primary_color ?? presetDefaults.primary
                          : presetDefaults.primary,
                      accent_color: paletteIsCompatible
                          ? tenant.theme?.accent_color ?? presetDefaults.accent
                          : presetDefaults.accent,
                      admin_name: '',
                      admin_email: '',
                      admin_password: '',
                  }
                : emptyTenantForm
        );
    }, [open, tenant]);

    const updateField = (field) => (event) => setForm((previous) => ({ ...previous, [field]: event.target.value }));
    const paletteOptions = onboardingPresets.filter((preset) =>
        (palettesByDesign[form.design] ?? []).includes(preset.value)
    );

    const submit = async (event) => {
        event.preventDefault();
        setIsSubmitting(true);

        try {
            const normalizedBillingAmount =
                String(form.billing_amount ?? '').trim() === '' ? null : Number(form.billing_amount);

            if (isEditing) {
                await apiPut(`/api/v1/platform/tenants/${tenant.id}`, {
                    name: form.name,
                    slug: form.slug,
                    status: form.status,
                    plan: form.plan.trim() === '' ? null : form.plan,
                    billing_amount: normalizedBillingAmount,
                    billing_currency: form.billing_currency.trim() === '' ? 'S/' : form.billing_currency.trim(),
                    custom_domain: normalizeDomain(form.custom_domain),
                    design: form.design,
                    theme_preset: form.theme_preset,
                    primary_color: form.primary_color,
                    accent_color: form.accent_color,
                });
                toast.success('Negocio actualizado.');
            } else {
                await apiPost('/api/v1/platform/tenants', {
                    name: form.name,
                    slug: form.slug,
                    status: form.status,
                    plan: form.plan.trim() === '' ? null : form.plan,
                    billing_amount: normalizedBillingAmount,
                    billing_currency: form.billing_currency.trim() === '' ? 'S/' : form.billing_currency.trim(),
                    custom_domain: normalizeDomain(form.custom_domain),
                    design: form.design,
                    theme_preset: form.theme_preset,
                    primary_color: form.primary_color,
                    accent_color: form.accent_color,
                    admin_name: form.admin_name,
                    admin_email: form.admin_email,
                    admin_password: form.admin_password,
                });
                toast.success('Negocio creado.');
            }

            onSaved();
            onClose();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(nextOpen) => (!nextOpen ? onClose() : null)}>
            <DialogContent className="max-h-[94vh] gap-5 overflow-y-auto sm:max-w-4xl">
                <DialogHeader>
                    <DialogTitle>{isEditing ? 'Editar negocio' : 'Nuevo negocio'}</DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Actualiza los datos del negocio, su acceso y el tema de su landing.'
                            : 'Crea un negocio con su landing, horarios base y administrador.'}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="grid gap-5">
                    <div className="grid gap-6 lg:grid-cols-2">
                        <div className="grid content-start gap-4">
                            <p className="text-sm font-semibold">Datos del negocio</p>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="tenant-name">Nombre</Label>
                                    <Input id="tenant-name" value={form.name} onChange={updateField('name')} required />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="tenant-slug">Subdominio</Label>
                                    <Input
                                        id="tenant-slug"
                                        value={form.slug}
                                        onChange={updateField('slug')}
                                        placeholder="mi-barberia"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="tenant-domain">Dominio personalizado</Label>
                                <Input
                                    id="tenant-domain"
                                    value={form.custom_domain}
                                    onChange={updateField('custom_domain')}
                                    placeholder="barberia.com"
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <div className="grid gap-2">
                                    <Label>Estado</Label>
                                    <Select
                                        value={form.status}
                                        onValueChange={(value) => setForm((previous) => ({ ...previous, status: value }))}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="active">Activo</SelectItem>
                                            <SelectItem value="suspended">Suspendido</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="tenant-plan">Plan</Label>
                                    <Input id="tenant-plan" value={form.plan} onChange={updateField('plan')} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="tenant-billing-amount">Monto ({form.billing_currency || 'S/'})</Label>
                                    <Input
                                        id="tenant-billing-amount"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder="150.00"
                                        value={form.billing_amount}
                                        onChange={updateField('billing_amount')}
                                    />
                                </div>
                            </div>

                            {!isEditing && (
                                <div className="grid gap-4 rounded-md border p-4">
                                    <p className="text-sm font-medium">Administrador del negocio</p>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="grid gap-2">
                                            <Label htmlFor="tenant-admin-name">Nombre</Label>
                                            <Input
                                                id="tenant-admin-name"
                                                value={form.admin_name}
                                                onChange={updateField('admin_name')}
                                                required
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="tenant-admin-email">Correo</Label>
                                            <Input
                                                id="tenant-admin-email"
                                                type="email"
                                                value={form.admin_email}
                                                onChange={updateField('admin_email')}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="tenant-admin-password">Contraseña</Label>
                                        <Input
                                            id="tenant-admin-password"
                                            type="password"
                                            value={form.admin_password}
                                            onChange={updateField('admin_password')}
                                            minLength={8}
                                            required
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="grid content-start gap-4 lg:border-l lg:pl-6">
                            <div className="grid gap-1">
                                <p className="text-sm font-semibold">Tema de la landing</p>
                                <p className="text-muted-foreground text-xs">
                                    Al cambiar de diseño se actualizan las imágenes por defecto si aún no fueron personalizadas.
                                </p>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="tenant-design">Diseño</Label>
                                <Select
                                    value={form.design}
                                    onValueChange={(value) => {
                                        const paletteKey = defaultPaletteByDesign[value] ?? 'classic';
                                        const preset = onboardingPresets.find((item) => item.value === paletteKey);

                                        setForm((previous) => ({
                                            ...previous,
                                            design: value,
                                            theme_preset: preset?.value ?? previous.theme_preset,
                                            primary_color: preset?.primary ?? previous.primary_color,
                                            accent_color: preset?.accent ?? previous.accent_color,
                                        }));
                                    }}
                                >
                                    <SelectTrigger id="tenant-design" className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {onboardingDesigns.map((design) => (
                                            <SelectItem key={design.value} value={design.value}>
                                                {design.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid gap-2">
                                <Label>Paleta</Label>
                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                    {paletteOptions.map((preset) => {
                                        const isSelected = form.theme_preset === preset.value;

                                        return (
                                            <button
                                                key={preset.value}
                                                type="button"
                                                aria-pressed={isSelected}
                                                onClick={() =>
                                                    setForm((previous) => ({
                                                        ...previous,
                                                        theme_preset: preset.value,
                                                        primary_color: preset.primary,
                                                        accent_color: preset.accent,
                                                    }))
                                                }
                                                className={`flex flex-col gap-2 rounded-md border p-2 text-left transition-colors ${
                                                    isSelected ? 'border-primary ring-primary/40 ring-2' : 'hover:border-foreground/40'
                                                }`}
                                            >
                                                <span className="flex h-7 overflow-hidden rounded border border-black/10">
                                                    <span className="flex-[2]" style={{ backgroundColor: preset.bg }} />
                                                    <span className="flex-1" style={{ backgroundColor: preset.primary }} />
                                                    <span className="flex-1" style={{ backgroundColor: preset.accent }} />
                                                </span>
                                                <span className="truncate text-xs font-medium">{preset.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="tenant-primary">Color principal</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            id="tenant-primary"
                                            type="color"
                                            className="h-9 w-12 shrink-0 p-1"
                                            value={form.primary_color}
                                            onChange={updateField('primary_color')}
                                        />
                                        <Input
                                            aria-label="Color principal (hex)"
                                            value={form.primary_color}
                                            onChange={updateField('primary_color')}
                                        />
                                    </div>
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="tenant-accent">Color de acento</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            id="tenant-accent"
                                            type="color"
                                            className="h-9 w-12 shrink-0 p-1"
                                            value={form.accent_color}
                                            onChange={updateField('accent_color')}
                                        />
                                        <Input
                                            aria-label="Color de acento (hex)"
                                            value={form.accent_color}
                                            onChange={updateField('accent_color')}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && <LoaderCircle className="animate-spin" />}
                            {isEditing ? 'Guardar cambios' : 'Crear negocio'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

const defaultBillingPeriod = () => {
    const label = new Date().toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });

    return label.charAt(0).toUpperCase() + label.slice(1);
};

function TenantReceiptDialog({ tenant, onClose }) {
    const [amount, setAmount] = useState(
        tenant?.billing_amount !== null && tenant?.billing_amount !== undefined ? String(tenant.billing_amount) : ''
    );
    const [currency, setCurrency] = useState(tenant?.billing_currency || 'S/');
    const [period, setPeriod] = useState(defaultBillingPeriod);
    const [paymentMethod, setPaymentMethod] = useState('Transferencia');
    const [concept, setConcept] = useState(
        `Suscripción de plataforma · Plan ${tenant?.plan ? tenant.plan : 'estándar'}`
    );
    const [notes, setNotes] = useState('');

    const openReceipt = (format) => {
        const numericAmount = amount.trim() === '' ? 0 : Number(amount);

        if (Number.isNaN(numericAmount) || numericAmount < 0) {
            toast.error('Ingresa un monto válido.');
            return;
        }

        const params = new URLSearchParams({
            format,
            inline: '1',
            amount: numericAmount.toFixed(2),
            currency: currency.trim() || 'S/',
            period: period.trim(),
            payment_method: paymentMethod,
            concept: concept.trim(),
        });

        if (notes.trim() !== '') {
            params.set('notes', notes.trim());
        }

        window.open(`/api/v1/platform/tenants/${tenant.id}/receipt?${params.toString()}`, '_blank', 'noopener,noreferrer');
    };

    return (
        <Dialog open onOpenChange={(nextOpen) => (!nextOpen ? onClose() : null)}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Constancia de pago · {tenant.name}</DialogTitle>
                    <DialogDescription>
                        Documento informativo de formalidad emitido con el logo de BarberFlow (sin valor tributario).
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4">
                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="grid gap-2">
                            <Label htmlFor="receipt-currency">Moneda</Label>
                            <Input
                                id="receipt-currency"
                                value={currency}
                                maxLength={8}
                                onChange={(event) => setCurrency(event.target.value)}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="receipt-amount">Monto abonado</Label>
                            <Input
                                id="receipt-amount"
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="150.00"
                                value={amount}
                                onChange={(event) => setAmount(event.target.value)}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="receipt-method">Medio de pago</Label>
                            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                                <SelectTrigger id="receipt-method" className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Transferencia">Transferencia</SelectItem>
                                    <SelectItem value="Yape / Plin">Yape / Plin</SelectItem>
                                    <SelectItem value="Efectivo">Efectivo</SelectItem>
                                    <SelectItem value="Tarjeta">Tarjeta</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="receipt-period">Periodo</Label>
                            <Input
                                id="receipt-period"
                                value={period}
                                onChange={(event) => setPeriod(event.target.value)}
                                placeholder="Diciembre 2026"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="receipt-notes">Observación (opcional)</Label>
                            <Input
                                id="receipt-notes"
                                value={notes}
                                onChange={(event) => setNotes(event.target.value)}
                                placeholder="Ej. N.º operación 123456"
                            />
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="receipt-concept">Concepto</Label>
                        <Input
                            id="receipt-concept"
                            value={concept}
                            onChange={(event) => setConcept(event.target.value)}
                        />
                    </div>
                </div>

                <DialogFooter className="gap-2 sm:justify-between">
                    <Button type="button" variant="outline" onClick={onClose}>
                        Cerrar
                    </Button>
                    <div className="flex flex-wrap gap-2">
                        <Button type="button" variant="secondary" onClick={() => openReceipt('ticket')}>
                            <ReceiptText className="size-4" />
                            Generar Ticket
                        </Button>
                        <Button type="button" onClick={() => openReceipt('a4')}>
                            <FileText className="size-4" />
                            Generar A4
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function TenantUsersDialog({ tenant, onClose }) {
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [form, setForm] = useState(emptyUserForm);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const loadUsers = useCallback(async () => {
        setIsLoading(true);
        try {
            const payload = await apiGet(`/api/v1/platform/tenants/${tenant.id}/users`);
            setUsers(payload.data);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsLoading(false);
        }
    }, [tenant.id]);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    const updateField = (field) => (event) => setForm((previous) => ({ ...previous, [field]: event.target.value }));

    const addUser = async (event) => {
        event.preventDefault();
        setIsSubmitting(true);

        try {
            await apiPost(`/api/v1/platform/tenants/${tenant.id}/users`, form);
            toast.success('Usuario agregado.');
            setForm(emptyUserForm);
            await loadUsers();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const changeRole = async (user, role) => {
        try {
            await apiPut(`/api/v1/platform/users/${user.id}`, {
                name: user.name,
                email: user.email,
                role,
            });
            toast.success('Rol actualizado.');
            await loadUsers();
        } catch (error) {
            toast.error(error.message);
        }
    };

    const removeUser = async (user) => {
        try {
            await apiDelete(`/api/v1/platform/users/${user.id}`);
            toast.success('Usuario eliminado.');
            await loadUsers();
        } catch (error) {
            toast.error(error.message);
        }
    };

    return (
        <Dialog open onOpenChange={(nextOpen) => (!nextOpen ? onClose() : null)}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Equipo de {tenant.name}</DialogTitle>
                    <DialogDescription>Administra quién puede acceder al panel del negocio.</DialogDescription>
                </DialogHeader>

                {isLoading ? (
                    <div className="flex justify-center py-6">
                        <LoaderCircle className="text-primary size-5 animate-spin" />
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Usuario</TableHead>
                                <TableHead>Rol</TableHead>
                                <TableHead className="text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell>
                                        <div className="grid gap-0.5">
                                            <span className="font-medium">{user.name}</span>
                                            <span className="text-muted-foreground text-xs">{user.email}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Select value={user.role} onValueChange={(value) => changeRole(user, value)}>
                                            <SelectTrigger className="h-8 w-40">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="tenant_admin">Administrador</SelectItem>
                                                <SelectItem value="staff">Staff</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => removeUser(user)}
                                            aria-label={`Eliminar ${user.name}`}
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {users.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-muted-foreground py-6 text-center">
                                        Sin usuarios registrados.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                )}

                <form onSubmit={addUser} className="grid gap-3 rounded-md border p-4">
                    <p className="text-sm font-medium">Agregar usuario</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Input placeholder="Nombre" value={form.name} onChange={updateField('name')} required />
                        <Input
                            type="email"
                            placeholder="correo@negocio.com"
                            value={form.email}
                            onChange={updateField('email')}
                            required
                        />
                        <Input
                            type="password"
                            placeholder="Contraseña (mín. 8)"
                            value={form.password}
                            onChange={updateField('password')}
                            minLength={8}
                            required
                        />
                        <Select value={form.role} onValueChange={(value) => setForm((previous) => ({ ...previous, role: value }))}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="tenant_admin">Administrador</SelectItem>
                                <SelectItem value="staff">Staff</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex justify-end">
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && <LoaderCircle className="animate-spin" />}
                            Agregar
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export function PlatformApp() {
    const [user, setUser] = useState(undefined);
    const [tenants, setTenants] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isTenantDialogOpen, setIsTenantDialogOpen] = useState(false);
    const [editingTenant, setEditingTenant] = useState(null);
    const [usersTenant, setUsersTenant] = useState(null);
    const [receiptTenant, setReceiptTenant] = useState(null);
    const [view, setView] = useState('businesses');
    const [selectedTenant, setSelectedTenant] = useState(null);
    const [theme, setTheme] = useState(readStoredTheme);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
        window.localStorage.setItem(themeStorageKey, theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme((previous) => (previous === 'dark' ? 'light' : 'dark'));
    };

    const selectView = (nextView) => {
        setSelectedTenant(null);
        setView(nextView);
    };

    const openTenantDetail = (tenant) => {
        setSelectedTenant(tenant);
    };

    const loadTenants = useCallback(async () => {
        setIsLoading(true);
        try {
            const payload = await apiGet('/api/v1/platform/tenants');
            setTenants(payload.data);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        let isMounted = true;

        apiGet('/api/v1/admin/me')
            .then((payload) => {
                if (!isMounted) {
                    return;
                }

                if (payload.data.is_super_admin) {
                    setUser(payload.data);
                } else {
                    setUser(null);
                }
            })
            .catch(() => {
                if (isMounted) {
                    setUser(null);
                }
            });

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        if (user) {
            loadTenants();
        }
    }, [user, loadTenants]);

    const handleLoggedIn = async (payload) => {
        if (!payload.is_super_admin) {
            await apiPost('/api/v1/admin/logout').catch(() => null);
            toast.error('Esta cuenta no pertenece a la plataforma.');
            return;
        }

        setUser(payload);
    };

    const logout = async () => {
        await apiPost('/api/v1/admin/logout').catch(() => null);
        setUser(null);
        setTenants([]);
        setSelectedTenant(null);
        setView('businesses');
    };

    const removeTenant = async (tenant) => {
        try {
            await apiDelete(`/api/v1/platform/tenants/${tenant.id}`);
            toast.success('Negocio eliminado.');
            await loadTenants();
        } catch (error) {
            toast.error(error.message);
        }
    };

    const openCreateDialog = () => {
        setEditingTenant(null);
        setIsTenantDialogOpen(true);
    };

    const openEditDialog = (tenant) => {
        setEditingTenant(tenant);
        setIsTenantDialogOpen(true);
    };

    if (user === undefined) {
        return (
            <>
                <FullscreenLoader />
                <Toaster theme={theme} />
            </>
        );
    }

    if (user === null) {
        return (
            <>
                <PlatformLogin onLoggedIn={handleLoggedIn} />
                <Toaster theme={theme} />
            </>
        );
    }

    const activeTenants = tenants.filter((tenant) => tenant.status === 'active').length;

    const viewTitle = platformSections.find((section) => section.id === view)?.label ?? 'Negocios';
    const pageTitle = selectedTenant ? selectedTenant.name : viewTitle;

    return (
        <>
            <TooltipProvider>
                <SidebarProvider>
                    <Sidebar>
                        <SidebarHeader className="flex-row items-center gap-2 px-4 py-4">
                            <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-md">
                                <ShieldCheck className="size-4" />
                            </div>
                            <div className="grid">
                                <span className="text-sm leading-tight font-semibold">BarberFlow</span>
                                <span className="text-muted-foreground text-xs leading-tight">Plataforma</span>
                            </div>
                        </SidebarHeader>
                        <SidebarContent>
                            <SidebarGroup>
                                <SidebarGroupLabel>Administración</SidebarGroupLabel>
                                <SidebarGroupContent>
                                    <SidebarMenu>
                                        {platformSections.map((section) => (
                                            <SidebarMenuItem key={section.id}>
                                                <SidebarMenuButton
                                                    isActive={view === section.id}
                                                    onClick={() => selectView(section.id)}
                                                >
                                                    <section.icon />
                                                    <span>{section.label}</span>
                                                </SidebarMenuButton>
                                            </SidebarMenuItem>
                                        ))}
                                    </SidebarMenu>
                                </SidebarGroupContent>
                            </SidebarGroup>
                        </SidebarContent>
                        <SidebarFooter className="gap-2 border-t p-3">
                            <SidebarMenu>
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild>
                                        <a href="/" target="_blank" rel="noreferrer">
                                            <ExternalLink />
                                            <span>Ver sitio</span>
                                        </a>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            </SidebarMenu>
                            <Button variant="outline" size="sm" onClick={logout}>
                                <LogOut />
                                Cerrar sesión
                            </Button>
                        </SidebarFooter>
                    </Sidebar>
                    <SidebarInset className="min-w-0">
                        <header className="bg-background/95 sticky top-0 z-30 flex h-14 items-center gap-2 border-b px-3 backdrop-blur md:gap-3 md:px-4">
                            <SidebarTrigger />
                            <Separator orientation="vertical" className="h-5" />
                            <h1 className="hidden truncate text-sm font-medium sm:block">{pageTitle}</h1>
                            <div className="ml-auto flex flex-1 items-center justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={toggleTheme}
                                    aria-label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
                                >
                                    {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
                                </Button>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            className="h-9 gap-2 rounded-full pr-2 pl-1"
                                            aria-label="Menú de cuenta"
                                        >
                                            <span className="bg-primary/15 text-primary flex size-7 shrink-0 items-center justify-center rounded-full">
                                                <ShieldCheck className="size-4" />
                                            </span>
                                            <span className="hidden max-w-[160px] truncate text-xs font-medium md:inline">
                                                {user.email}
                                            </span>
                                            <ChevronDown className="text-muted-foreground hidden size-3.5 md:inline" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-56">
                                        <DropdownMenuLabel className="grid gap-0.5 font-normal">
                                            <span className="truncate text-sm font-medium">{user.name}</span>
                                            <span className="text-muted-foreground truncate text-xs">
                                                {user.email}
                                            </span>
                                        </DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem onSelect={toggleTheme} className="cursor-pointer">
                                            {theme === 'dark' ? (
                                                <Sun className="size-4" />
                                            ) : (
                                                <Moon className="size-4" />
                                            )}
                                            <span>{theme === 'dark' ? 'Tema claro' : 'Tema oscuro'}</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onSelect={logout}
                                            className="text-destructive focus:text-destructive cursor-pointer"
                                        >
                                            <LogOut className="size-4" />
                                            <span>Cerrar sesión</span>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </header>
                        <main className="min-w-0 flex-1 overflow-x-hidden p-4 md:p-6">
                            {selectedTenant ? (
                                <TenantDetail tenant={selectedTenant} onBack={() => setSelectedTenant(null)} />
                            ) : view === 'reports' ? (
                                <PlatformReports onOpenTenant={openTenantDetail} />
                            ) : view === 'announcements' ? (
                                <PlatformAnnouncements tenants={tenants} />
                            ) : (
                                <div className="grid gap-6">
                                    <div className="grid gap-4 sm:grid-cols-3">
                                        <Card>
                                            <CardHeader>
                                                <CardDescription>Negocios</CardDescription>
                                                <CardTitle className="text-3xl">{tenants.length}</CardTitle>
                                            </CardHeader>
                                            <CardContent className="text-muted-foreground flex items-center gap-2 text-sm">
                                                <Building2 className="size-4" />
                                                Total registrados
                                            </CardContent>
                                        </Card>
                                        <Card>
                                            <CardHeader>
                                                <CardDescription>Activos</CardDescription>
                                                <CardTitle className="text-3xl">{activeTenants}</CardTitle>
                                            </CardHeader>
                                            <CardContent className="text-muted-foreground flex items-center gap-2 text-sm">
                                                <ShieldCheck className="size-4" />
                                                Con acceso habilitado
                                            </CardContent>
                                        </Card>
                                        <Card>
                                            <CardHeader>
                                                <CardDescription>Suspendidos</CardDescription>
                                                <CardTitle className="text-3xl">
                                                    {tenants.length - activeTenants}
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="text-muted-foreground flex items-center gap-2 text-sm">
                                                <Lock className="size-4" />
                                                Sin acceso público
                                            </CardContent>
                                        </Card>
                                    </div>

                                    <Card>
                                        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                            <div>
                                                <CardTitle>Negocios</CardTitle>
                                                <CardDescription>Gestiona clientes, planes y accesos.</CardDescription>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={loadTenants}
                                                    disabled={isLoading}
                                                >
                                                    <RefreshCcw
                                                        className={isLoading ? 'size-4 animate-spin' : 'size-4'}
                                                    />
                                                    Actualizar
                                                </Button>
                                                <Button size="sm" onClick={openCreateDialog}>
                                                    <Plus className="size-4" />
                                                    Nuevo negocio
                                                </Button>
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>Negocio</TableHead>
                                                        <TableHead>Plan</TableHead>
                                                        <TableHead>Cobro</TableHead>
                                                        <TableHead>Estado</TableHead>
                                                        <TableHead>Equipo</TableHead>
                                                        <TableHead className="text-right">Acciones</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {tenants.map((tenant) => (
                                                        <TableRow key={tenant.id}>
                                                            <TableCell>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openTenantDetail(tenant)}
                                                                    className="grid cursor-pointer gap-0.5 text-left"
                                                                >
                                                                    <span className="font-medium">{tenant.name}</span>
                                                                    <span className="text-muted-foreground text-xs">
                                                                        {tenant.slug}.
                                                                        {window.location.hostname.replace(/^admin\./, '')}
                                                                    </span>
                                                                </button>
                                                            </TableCell>
                                                            <TableCell>{tenant.plan ?? '—'}</TableCell>
                                                            <TableCell className="tabular-nums">
                                                                {tenant.billing_amount !== null &&
                                                                tenant.billing_amount !== undefined
                                                                    ? `${tenant.billing_currency || 'S/'} ${Number(tenant.billing_amount).toFixed(2)}`
                                                                    : '—'}
                                                            </TableCell>
                                                            <TableCell>
                                                                <Badge
                                                                    variant={
                                                                        tenant.status === 'active'
                                                                            ? 'default'
                                                                            : 'destructive'
                                                                    }
                                                                >
                                                                    {tenant.status_label}
                                                                </Badge>
                                                            </TableCell>
                                                            <TableCell>{tenant.users_count ?? 0}</TableCell>
                                                            <TableCell className="text-right">
                                                                <div className="flex justify-end gap-1">
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => openTenantDetail(tenant)}
                                                                    >
                                                                        Ver
                                                                    </Button>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        onClick={() => setReceiptTenant(tenant)}
                                                                        title="Generar constancia de pago (Ticket / A4)"
                                                                        aria-label={`Constancia de pago de ${tenant.name}`}
                                                                    >
                                                                        <ReceiptText className="size-4" />
                                                                    </Button>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        onClick={() => setUsersTenant(tenant)}
                                                                        aria-label={`Equipo de ${tenant.name}`}
                                                                    >
                                                                        <Users className="size-4" />
                                                                    </Button>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => openEditDialog(tenant)}
                                                                    >
                                                                        Editar
                                                                    </Button>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        onClick={() => removeTenant(tenant)}
                                                                        aria-label={`Eliminar ${tenant.name}`}
                                                                    >
                                                                        <Trash2 className="size-4" />
                                                                    </Button>
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                    {!isLoading && tenants.length === 0 && (
                                                        <TableRow>
                                                            <TableCell
                                                                colSpan={6}
                                                                className="text-muted-foreground py-8 text-center"
                                                            >
                                                                Aún no hay negocios. Crea el primero.
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </CardContent>
                                    </Card>
                                </div>
                            )}
                        </main>
                    </SidebarInset>
                </SidebarProvider>
            </TooltipProvider>

            <TenantDialog
                open={isTenantDialogOpen}
                tenant={editingTenant}
                onClose={() => setIsTenantDialogOpen(false)}
                onSaved={loadTenants}
            />

            {usersTenant && <TenantUsersDialog tenant={usersTenant} onClose={() => setUsersTenant(null)} />}

            {receiptTenant && <TenantReceiptDialog tenant={receiptTenant} onClose={() => setReceiptTenant(null)} />}

            <Toaster theme={theme} />
        </>
    );
}
