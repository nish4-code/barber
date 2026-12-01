import { useState } from 'react';
import { Eye, EyeOff, KeyRound, LoaderCircle, Save, User } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/admin/FormField';
import { apiPut } from '@/lib/api';

const getInitials = (name) =>
    String(name ?? '')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('') || 'A';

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

export function ProfilePage({ user, onUserUpdated }) {
    const [profile, setProfile] = useState({ name: user?.name ?? '', email: user?.email ?? '' });
    const [isSavingProfile, setIsSavingProfile] = useState(false);

    const [passwords, setPasswords] = useState({
        current_password: '',
        password: '',
        password_confirmation: '',
    });
    const [isSavingPassword, setIsSavingPassword] = useState(false);

    const saveProfile = async (event) => {
        event.preventDefault();
        setIsSavingProfile(true);

        try {
            const payload = await apiPut('/api/v1/admin/profile', profile);
            onUserUpdated(payload.data);
            toast.success('Perfil actualizado.');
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

    return (
        <div className="grid gap-6">
            <div className="flex items-center gap-4">
                <span className="bg-primary/15 text-primary flex size-14 shrink-0 items-center justify-center rounded-full text-lg font-semibold">
                    {getInitials(profile.name)}
                </span>
                <div className="grid gap-0.5">
                    <h2 className="text-xl font-semibold tracking-tight">{profile.name || 'Administrador'}</h2>
                    <p className="text-muted-foreground text-sm">{profile.email}</p>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <User className="text-primary size-4" />
                            Datos de la cuenta
                        </CardTitle>
                        <CardDescription>Actualiza tu nombre y correo de acceso al panel.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={saveProfile} className="grid gap-4">
                            <FormField id="profile-name" label="Nombre">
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
                            <div className="flex justify-end pt-2">
                                <Button type="submit" disabled={isSavingProfile}>
                                    {isSavingProfile ? <LoaderCircle className="animate-spin" /> : <Save />}
                                    Guardar perfil
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <KeyRound className="text-primary size-4" />
                            Cambiar contraseña
                        </CardTitle>
                        <CardDescription>Usa una contraseña segura de al menos 8 caracteres.</CardDescription>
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
                            <FormField id="new-password" label="Nueva contraseña">
                                <PasswordInput
                                    id="new-password"
                                    placeholder="Mínimo 8 caracteres"
                                    value={passwords.password}
                                    onChange={(event) =>
                                        setPasswords((previous) => ({ ...previous, password: event.target.value }))
                                    }
                                />
                            </FormField>
                            <FormField id="confirm-password" label="Confirmar nueva contraseña">
                                <PasswordInput
                                    id="confirm-password"
                                    placeholder="Repite la nueva contraseña"
                                    value={passwords.password_confirmation}
                                    onChange={(event) =>
                                        setPasswords((previous) => ({
                                            ...previous,
                                            password_confirmation: event.target.value,
                                        }))
                                    }
                                />
                            </FormField>
                            <div className="flex justify-end pt-2">
                                <Button type="submit" disabled={isSavingPassword}>
                                    {isSavingPassword ? <LoaderCircle className="animate-spin" /> : <Save />}
                                    Actualizar contraseña
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
