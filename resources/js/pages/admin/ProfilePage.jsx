import { useEffect, useRef, useState } from 'react';
import {
    Calendar,
    Camera,
    Eye,
    EyeOff,
    KeyRound,
    Laptop,
    LoaderCircle,
    LogOut,
    Mail,
    Moon,
    Phone,
    Save,
    ShieldCheck,
    Sun,
    Trash2,
    User,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { FormField } from '@/components/admin/FormField';
import { apiDelete, apiGet, apiPost, apiPut } from '@/lib/api';
import { formatDateTime } from '@/lib/format';

const getInitials = (name) =>
    String(name ?? '')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('') || 'A';

const formatMemberSince = (isoString) => {
    if (!isoString) {
        return 'Cuenta activa';
    }

    return new Date(isoString).toLocaleDateString('es-PE', {
        month: 'long',
        year: 'numeric',
    });
};

const evaluatePasswordStrength = (password) => {
    if (!password) {
        return { score: 0, label: '' };
    }

    let points = 0;

    if (password.length >= 8) {
        points += 35;
    }

    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) {
        points += 25;
    }

    if (/\d/.test(password)) {
        points += 20;
    }

    if (/[^A-Za-z0-9]/.test(password)) {
        points += 20;
    }

    const label = points < 50 ? 'Débil' : points < 80 ? 'Media' : 'Fuerte';

    return { score: points, label };
};

const describeDevice = (userAgent) => {
    if (!userAgent) {
        return 'Navegador web';
    }

    const browser = /Edg/i.test(userAgent)
        ? 'Edge'
        : /Chrome/i.test(userAgent)
          ? 'Chrome'
          : /Firefox/i.test(userAgent)
            ? 'Firefox'
            : /Safari/i.test(userAgent)
              ? 'Safari'
              : 'Navegador';

    const os = /Windows/i.test(userAgent)
        ? 'Windows'
        : /Mac OS/i.test(userAgent)
          ? 'macOS'
          : /Android/i.test(userAgent)
            ? 'Android'
            : /iPhone|iPad/i.test(userAgent)
              ? 'iOS'
              : /Linux/i.test(userAgent)
                ? 'Linux'
                : 'Escritorio';

    return `${browser} en ${os}`;
};

function PasswordInput({ id, value, onChange, placeholder }) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="relative">
            <Input
                id={id}
                type={visible ? 'text' : 'password'}
                required
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                className="pr-10"
            />
            <button
                type="button"
                aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                onClick={() => setVisible((previous) => !previous)}
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0"
            >
                {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
        </div>
    );
}

export function ProfilePage({ user, theme, onSetTheme, onUserUpdated }) {
    const fileInputRef = useRef(null);
    const [profile, setProfile] = useState({
        name: user?.name ?? '',
        email: user?.email ?? '',
        phone: user?.phone ?? '',
        role_title: user?.role_title ?? '',
        bio: user?.bio ?? '',
        avatar_path: user?.avatar_path ?? '',
    });
    const [isSavingProfile, setIsSavingProfile] = useState(false);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    const [avatarFailed, setAvatarFailed] = useState(false);
    const [sessions, setSessions] = useState([]);
    const [isRevokingSessions, setIsRevokingSessions] = useState(false);

    const [passwords, setPasswords] = useState({
        current_password: '',
        password: '',
        password_confirmation: '',
    });
    const [isSavingPassword, setIsSavingPassword] = useState(false);

    const loadSessions = () =>
        apiGet('/api/v1/admin/profile/sessions')
            .then((payload) => setSessions(payload.data))
            .catch(() => {});

    useEffect(() => {
        loadSessions();
    }, []);

    const handleAvatarUpload = async (event) => {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        const formData = new FormData();
        formData.append('image', file);
        setIsUploadingAvatar(true);

        try {
            const uploaded = await apiPost('/api/v1/admin/uploads', formData);
            const nextProfile = { ...profile, avatar_path: uploaded.data.path };
            const saved = await apiPut('/api/v1/admin/profile', {
                ...nextProfile,
                phone: nextProfile.phone || null,
                role_title: nextProfile.role_title || null,
                bio: nextProfile.bio || null,
                avatar_path: nextProfile.avatar_path || null,
            });
            setProfile(nextProfile);
            onUserUpdated(saved.data);
            toast.success('Foto de perfil actualizada.');
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsUploadingAvatar(false);
            event.target.value = '';
        }
    };

    const removeAvatar = async () => {
        const nextProfile = { ...profile, avatar_path: '' };
        setProfile(nextProfile);

        try {
            const saved = await apiPut('/api/v1/admin/profile', {
                ...nextProfile,
                phone: nextProfile.phone || null,
                role_title: nextProfile.role_title || null,
                bio: nextProfile.bio || null,
                avatar_path: null,
            });
            onUserUpdated(saved.data);
            toast.success('Foto eliminada.');
        } catch (error) {
            toast.error(error.message);
        }
    };

    const saveProfile = async (event) => {
        event.preventDefault();
        setIsSavingProfile(true);

        try {
            const payload = await apiPut('/api/v1/admin/profile', {
                ...profile,
                phone: profile.phone || null,
                role_title: profile.role_title || null,
                bio: profile.bio || null,
                avatar_path: profile.avatar_path || null,
            });
            onUserUpdated(payload.data);
            toast.success('Perfil guardado correctamente.');
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsSavingProfile(false);
        }
    };

    const savePassword = async (event) => {
        event.preventDefault();
        setIsSavingPassword(true);

        try {
            await apiPut('/api/v1/admin/profile/password', passwords);
            setPasswords({ current_password: '', password: '', password_confirmation: '' });
            toast.success('Contraseña actualizada correctamente.');
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsSavingPassword(false);
        }
    };

    const revokeOtherSessions = async () => {
        setIsRevokingSessions(true);

        try {
            await apiDelete('/api/v1/admin/profile/sessions');
            await loadSessions();
            toast.success('Se cerraron las demás sesiones activas.');
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsRevokingSessions(false);
        }
    };

    const passwordStrength = evaluatePasswordStrength(passwords.password);
    const hasOtherSessions = sessions.some((session) => !session.is_current);

    useEffect(() => {
        setAvatarFailed(false);
    }, [profile.avatar_path]);

    return (
        <div className="grid gap-6">
            <Card>
                <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <div className="relative w-fit">
                            {profile.avatar_path && !avatarFailed ? (
                                <img
                                    src={profile.avatar_path}
                                    alt={profile.name}
                                    onError={() => setAvatarFailed(true)}
                                    className="size-20 rounded-full border object-cover"
                                />
                            ) : (
                                <span className="bg-primary/15 text-primary flex size-20 items-center justify-center rounded-full text-2xl font-semibold">
                                    {getInitials(profile.name)}
                                </span>
                            )}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                className="hidden"
                                onChange={handleAvatarUpload}
                            />
                            <Button
                                type="button"
                                size="icon"
                                variant="secondary"
                                aria-label="Cambiar foto de perfil"
                                disabled={isUploadingAvatar}
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute -right-1 -bottom-1 size-8 rounded-full border shadow-sm"
                            >
                                {isUploadingAvatar ? (
                                    <LoaderCircle className="size-3.5 animate-spin" />
                                ) : (
                                    <Camera className="size-3.5" />
                                )}
                            </Button>
                        </div>

                        <div className="grid gap-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-xl font-semibold tracking-tight">
                                    {profile.name || 'Administrador'}
                                </h2>
                                <Badge variant="secondary" className="gap-1">
                                    <ShieldCheck className="text-primary size-3" />
                                    {profile.role_title || 'Administrador'}
                                </Badge>
                            </div>
                            <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                                <span className="inline-flex items-center gap-1.5">
                                    <Mail className="size-3.5" />
                                    {profile.email}
                                </span>
                                {profile.phone && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <Phone className="size-3.5" />
                                        {profile.phone}
                                    </span>
                                )}
                                <span className="inline-flex items-center gap-1.5 capitalize">
                                    <Calendar className="size-3.5" />
                                    Miembro desde {formatMemberSince(user?.created_at)}
                                </span>
                            </div>
                            {profile.bio && (
                                <p className="text-muted-foreground mt-1 max-w-xl text-xs leading-relaxed">
                                    {profile.bio}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isUploadingAvatar}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <Camera className="size-4" />
                            Subir foto
                        </Button>
                        {profile.avatar_path && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="text-muted-foreground hover:text-destructive"
                                onClick={removeAvatar}
                            >
                                <Trash2 className="size-4" />
                                Quitar
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <User className="text-primary size-4" />
                            Información personal
                        </CardTitle>
                        <CardDescription>Datos de tu perfil de administrador y contacto interno.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={saveProfile} className="grid gap-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <FormField id="profile-name" label="Nombre completo">
                                    <Input
                                        id="profile-name"
                                        type="text"
                                        required
                                        value={profile.name}
                                        onChange={(event) =>
                                            setProfile((previous) => ({ ...previous, name: event.target.value }))
                                        }
                                    />
                                </FormField>
                                <FormField id="profile-role" label="Cargo o rol">
                                    <Input
                                        id="profile-role"
                                        type="text"
                                        placeholder="Ej. Dueño / Barbero principal"
                                        value={profile.role_title}
                                        onChange={(event) =>
                                            setProfile((previous) => ({ ...previous, role_title: event.target.value }))
                                        }
                                    />
                                </FormField>
                                <FormField id="profile-email" label="Correo electrónico">
                                    <Input
                                        id="profile-email"
                                        type="email"
                                        required
                                        value={profile.email}
                                        onChange={(event) =>
                                            setProfile((previous) => ({ ...previous, email: event.target.value }))
                                        }
                                    />
                                </FormField>
                                <FormField id="profile-phone" label="Teléfono">
                                    <Input
                                        id="profile-phone"
                                        type="tel"
                                        placeholder="Ej. +51 999 888 777"
                                        value={profile.phone}
                                        onChange={(event) =>
                                            setProfile((previous) => ({ ...previous, phone: event.target.value }))
                                        }
                                    />
                                </FormField>
                            </div>

                            <FormField id="profile-bio" label="Acerca de mí">
                                <Textarea
                                    id="profile-bio"
                                    rows={3}
                                    maxLength={300}
                                    placeholder="Breve descripción de tu rol en la barbería..."
                                    value={profile.bio}
                                    onChange={(event) =>
                                        setProfile((previous) => ({ ...previous, bio: event.target.value }))
                                    }
                                />
                            </FormField>

                            <div className="flex justify-end pt-1">
                                <Button type="submit" disabled={isSavingProfile}>
                                    {isSavingProfile ? <LoaderCircle className="animate-spin" /> : <Save />}
                                    Guardar cambios
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <div className="grid gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <KeyRound className="text-primary size-4" />
                                Seguridad y contraseña
                            </CardTitle>
                            <CardDescription>Usa al menos 8 caracteres combinando letras y números.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={savePassword} className="grid gap-4">
                                <FormField id="current-password" label="Contraseña actual">
                                    <PasswordInput
                                        id="current-password"
                                        placeholder="Ingresa tu contraseña actual"
                                        value={passwords.current_password}
                                        onChange={(event) =>
                                            setPasswords((previous) => ({
                                                ...previous,
                                                current_password: event.target.value,
                                            }))
                                        }
                                    />
                                </FormField>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <FormField id="new-password" label="Nueva contraseña">
                                        <PasswordInput
                                            id="new-password"
                                            placeholder="Mínimo 8 caracteres"
                                            value={passwords.password}
                                            onChange={(event) =>
                                                setPasswords((previous) => ({
                                                    ...previous,
                                                    password: event.target.value,
                                                }))
                                            }
                                        />
                                    </FormField>
                                    <FormField id="confirm-password" label="Confirmar contraseña">
                                        <PasswordInput
                                            id="confirm-password"
                                            placeholder="Repite la contraseña"
                                            value={passwords.password_confirmation}
                                            onChange={(event) =>
                                                setPasswords((previous) => ({
                                                    ...previous,
                                                    password_confirmation: event.target.value,
                                                }))
                                            }
                                        />
                                    </FormField>
                                </div>

                                {passwords.password && (
                                    <div className="grid gap-1.5">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-muted-foreground">Seguridad de la contraseña</span>
                                            <span className="font-medium">{passwordStrength.label}</span>
                                        </div>
                                        <Progress value={passwordStrength.score} />
                                    </div>
                                )}

                                <div className="flex justify-end pt-1">
                                    <Button type="submit" disabled={isSavingPassword}>
                                        {isSavingPassword ? <LoaderCircle className="animate-spin" /> : <Save />}
                                        Actualizar contraseña
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-start justify-between gap-4">
                            <div className="grid gap-1">
                                <CardTitle className="text-base">Apariencia y sesiones</CardTitle>
                                <CardDescription>Elige tu tema del panel y revisa tus accesos activos.</CardDescription>
                            </div>
                            {hasOtherSessions && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={isRevokingSessions}
                                    onClick={revokeOtherSessions}
                                >
                                    <LogOut className="size-3.5" />
                                    Cerrar otras
                                </Button>
                            )}
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => onSetTheme?.('dark')}
                                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border p-3 text-left text-sm transition-colors ${
                                        theme === 'dark' ? 'border-primary bg-primary/10' : 'hover:bg-accent'
                                    }`}
                                >
                                    <Moon className="text-primary size-4" />
                                    <div className="grid">
                                        <span className="font-medium">Tema oscuro</span>
                                        <span className="text-muted-foreground text-[11px]">Espresso cálido</span>
                                    </div>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onSetTheme?.('light')}
                                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border p-3 text-left text-sm transition-colors ${
                                        theme === 'light' ? 'border-primary bg-primary/10' : 'hover:bg-accent'
                                    }`}
                                >
                                    <Sun className="text-primary size-4" />
                                    <div className="grid">
                                        <span className="font-medium">Tema claro</span>
                                        <span className="text-muted-foreground text-[11px]">Arena luminoso</span>
                                    </div>
                                </button>
                            </div>

                            {sessions.length > 0 && (
                                <div className="grid gap-2 border-t pt-3">
                                    <span className="text-muted-foreground text-xs font-medium">Sesiones activas</span>
                                    {sessions.map((session) => (
                                        <div
                                            key={session.id}
                                            className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-xs"
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <Laptop className="text-muted-foreground size-4 shrink-0" />
                                                <div className="grid">
                                                    <span className="font-medium">
                                                        {describeDevice(session.user_agent)}
                                                    </span>
                                                    <span className="text-muted-foreground text-[11px]">
                                                        IP {session.ip_address || 'local'} ·{' '}
                                                        {formatDateTime(session.last_active)}
                                                    </span>
                                                </div>
                                            </div>
                                            {session.is_current && <Badge variant="secondary">Actual</Badge>}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
