import { useState } from 'react';
import { CalendarCheck, Eye, EyeOff, LoaderCircle, Lock, Mail, Sparkle, TrendingUp, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiPost } from '@/lib/api';

const highlights = [
    { icon: CalendarCheck, text: 'Reservas online siempre al día' },
    { icon: TrendingUp, text: 'Ingresos y reportes en tiempo real' },
    { icon: Users, text: 'Clientes y servicios bajo control' },
];

function IconInput({ id, icon: Icon, trailing, ...props }) {
    return (
        <div className="relative">
            <Icon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input id={id} className="h-11 pr-11 pl-10" {...props} />
            {trailing}
        </div>
    );
}

export function LoginPage({ onLoggedIn }) {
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

    const updateField = (field) => (event) => setCredentials((previous) => ({ ...previous, [field]: event.target.value }));

    return (
        <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
            <div className="relative hidden overflow-hidden lg:block">
                <img src="/images/salon-hero.jpg" alt="" className="absolute inset-0 size-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/30" />
                <div className="relative flex h-full flex-col justify-between p-12 text-white">
                    <div className="flex items-center gap-2.5">
                        <Sparkle className="size-6 fill-[#d26a3d] text-[#d26a3d]" strokeWidth={1.5} />
                        <span className="text-lg font-semibold tracking-tight">Atelier Lumière</span>
                    </div>
                    <div className="max-w-md">
                        <h2 className="text-4xl leading-tight font-semibold tracking-tight">
                            Gestiona tu salón de belleza con la misma calma y detalle de cada atención.
                        </h2>
                        <ul className="mt-8 grid gap-4">
                            {highlights.map((item) => (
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
                        <span className="text-lg font-semibold tracking-tight">Atelier Lumière</span>
                    </div>

                    <div className="mb-8 grid gap-2">
                        <h1 className="text-3xl font-semibold tracking-tight">Bienvenido de nuevo</h1>
                        <p className="text-muted-foreground text-sm">Inicia sesión para acceder al panel de administración.</p>
                    </div>

                    <form onSubmit={submitLogin} className="grid gap-5">
                        <div className="grid gap-2">
                            <Label htmlFor="login-email">Correo electrónico</Label>
                            <IconInput
                                id="login-email"
                                icon={Mail}
                                type="email"
                                autoComplete="email"
                                placeholder="tu@correo.com"
                                required
                                value={credentials.email}
                                onChange={updateField('email')}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="login-password">Contraseña</Label>
                            <IconInput
                                id="login-password"
                                icon={Lock}
                                type={isPasswordVisible ? 'text' : 'password'}
                                autoComplete="current-password"
                                placeholder="Tu contraseña"
                                required
                                value={credentials.password}
                                onChange={updateField('password')}
                                trailing={
                                    <button
                                        type="button"
                                        onClick={() => setIsPasswordVisible((previous) => !previous)}
                                        aria-label={isPasswordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                        className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0 transition-colors"
                                    >
                                        {isPasswordVisible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                    </button>
                                }
                            />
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
                        Acceso restringido al personal autorizado.
                    </p>
                </div>
            </div>
        </div>
    );
}
