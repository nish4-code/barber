import { useEffect, useState } from 'react';
import {
    CalendarDays,
    CalendarRange,
    ChevronDown,
    Clock,
    ExternalLink,
    FileBarChart2,
    FileText,
    LayoutDashboard,
    LoaderCircle,
    LogOut,
    Moon,
    Scissors,
    Sun,
    UserCog,
    Users,
} from 'lucide-react';
import { AdminNotifications } from '@/components/admin/AdminNotifications';
import { AdminSearch } from '@/components/admin/AdminSearch';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { Separator } from '@/components/ui/separator';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { apiGet, apiPost } from '@/lib/api';
import { BookingsPage } from '@/pages/admin/BookingsPage';
import { CalendarPage } from '@/pages/admin/CalendarPage';
import { ContentPage } from '@/pages/admin/ContentPage';
import { CustomersPage } from '@/pages/admin/CustomersPage';
import { DashboardPage } from '@/pages/admin/DashboardPage';
import { HoursPage } from '@/pages/admin/HoursPage';
import { LoginPage } from '@/pages/admin/LoginPage';
import { ProfilePage } from '@/pages/admin/ProfilePage';
import { ReportsPage } from '@/pages/admin/ReportsPage';
import { ServicesPage } from '@/pages/admin/ServicesPage';

const THEME_STORAGE_KEY = 'barber-admin-theme';

const sidebarGroups = [
    {
        label: 'Operación',
        items: [
            { id: 'dashboard', path: '/admin/resumen', label: 'Resumen', icon: LayoutDashboard, component: DashboardPage },
            { id: 'calendar', path: '/admin/calendario', label: 'Calendario', icon: CalendarRange, component: CalendarPage },
            { id: 'bookings', path: '/admin/reservas', label: 'Reservas', icon: CalendarDays, component: BookingsPage },
            { id: 'customers', path: '/admin/clientes', label: 'Clientes', icon: Users, component: CustomersPage },
            { id: 'reports', path: '/admin/reportes', label: 'Reportes', icon: FileBarChart2, component: ReportsPage },
        ],
    },
    {
        label: 'Negocio',
        items: [
            { id: 'services', path: '/admin/servicios', label: 'Servicios', icon: Scissors, component: ServicesPage },
            { id: 'hours', path: '/admin/horarios', label: 'Horarios', icon: Clock, component: HoursPage },
            { id: 'content', path: '/admin/contenido', label: 'Contenido web', icon: FileText, component: ContentPage },
        ],
    },
];

const sections = [
    ...sidebarGroups.flatMap((group) => group.items),
    { id: 'profile', path: '/admin/perfil', label: 'Mi perfil', icon: UserCog, component: ProfilePage },
];

const readInitialTheme = () => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);

    return saved === 'light' ? 'light' : 'dark';
};

const getInitials = (name) =>
    String(name ?? '')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('') || 'A';

const resolveSectionFromPath = (pathname) => {
    const normalized = pathname.replace(/\/+$/, '');
    const matched = sections.find((section) => section.path === normalized);

    return matched ? matched.id : 'dashboard';
};

function AdminShell({ user, theme, onToggleTheme, onSetTheme, onUserUpdated, onLoggedOut }) {
    const [activeSectionId, setActiveSectionId] = useState(() => resolveSectionFromPath(window.location.pathname));
    const [avatarFailed, setAvatarFailed] = useState(false);
    const activeSection = sections.find((section) => section.id === activeSectionId) ?? sections[0];
    const ActiveComponent = activeSection.component;

    useEffect(() => {
        setAvatarFailed(false);
    }, [user?.avatar_path]);

    useEffect(() => {
        const currentNormalized = window.location.pathname.replace(/\/+$/, '');

        if (currentNormalized === '/admin') {
            window.history.replaceState(null, '', activeSection.path + window.location.search);
        }

        const handlePopState = () => {
            setActiveSectionId(resolveSectionFromPath(window.location.pathname));
        };

        window.addEventListener('popstate', handlePopState);

        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    const navigateToSection = (sectionId) => {
        const target = sections.find((section) => section.id === sectionId);

        if (!target) {
            return;
        }

        setActiveSectionId(target.id);

        if (window.location.pathname !== target.path) {
            window.history.pushState(null, '', target.path);
        }
    };

    const logout = async () => {
        await apiPost('/api/v1/admin/logout');
        onLoggedOut();
    };

    return (
        <SidebarProvider>
            <Sidebar>
                <SidebarHeader className="flex-row items-center gap-2 px-4 py-4">
                    <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-md">
                        <Scissors className="size-4" />
                    </div>
                    <span className="font-semibold">Atelier Lumière</span>
                </SidebarHeader>
                <SidebarContent>
                    {sidebarGroups.map((group) => (
                        <SidebarGroup key={group.label}>
                            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                            <SidebarGroupContent>
                                <SidebarMenu>
                                    {group.items.map((section) => (
                                        <SidebarMenuItem key={section.id}>
                                            <SidebarMenuButton
                                                isActive={section.id === activeSectionId}
                                                onClick={() => navigateToSection(section.id)}
                                            >
                                                <section.icon />
                                                <span>{section.label}</span>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    ))}
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </SidebarGroup>
                    ))}
                </SidebarContent>
                <SidebarFooter className="gap-2 border-t p-3">
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild>
                                <a href="/" target="_blank" rel="noreferrer">
                                    <ExternalLink />
                                    <span>Ver sitio web</span>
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
                    <h1 className="hidden text-sm font-medium sm:block">{activeSection.label}</h1>
                    <div className="ml-auto flex flex-1 items-center justify-end gap-2">
                        <AdminSearch sections={sections} onNavigate={navigateToSection} />
                        <AdminNotifications onOpenBookings={() => navigateToSection('bookings')} />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={onToggleTheme}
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
                                    {user.avatar_path && !avatarFailed ? (
                                        <img
                                            src={user.avatar_path}
                                            alt={user.name}
                                            onError={() => setAvatarFailed(true)}
                                            className="size-7 shrink-0 rounded-full object-cover"
                                        />
                                    ) : (
                                        <span className="bg-primary/15 text-primary flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                                            {getInitials(user.name)}
                                        </span>
                                    )}
                                    <span className="hidden max-w-[120px] truncate text-xs font-medium md:inline">
                                        {user.name}
                                    </span>
                                    <ChevronDown className="text-muted-foreground hidden size-3.5 md:inline" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                                <DropdownMenuLabel className="grid gap-0.5 font-normal">
                                    <span className="truncate text-sm font-medium">{user.name}</span>
                                    <span className="text-muted-foreground truncate text-xs">{user.email}</span>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onSelect={() => navigateToSection('profile')}
                                    className="cursor-pointer"
                                >
                                    <UserCog className="size-4" />
                                    <span>Mi perfil</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onSelect={onToggleTheme} className="cursor-pointer">
                                    {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
                                    <span>{theme === 'dark' ? 'Tema claro' : 'Tema oscuro'}</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild className="cursor-pointer">
                                    <a href="/" target="_blank" rel="noreferrer">
                                        <ExternalLink className="size-4" />
                                        <span>Ver landing</span>
                                    </a>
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
                    <ActiveComponent
                        user={user}
                        theme={theme}
                        onSetTheme={onSetTheme}
                        onUserUpdated={onUserUpdated}
                    />
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}

export function AdminApp() {
    const [user, setUser] = useState(null);
    const [isCheckingSession, setIsCheckingSession] = useState(true);
    const [theme, setTheme] = useState(readInitialTheme);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    }, [theme]);

    useEffect(() => {
        apiGet('/api/v1/admin/me')
            .then((payload) => setUser(payload.data))
            .catch(() => setUser(null))
            .finally(() => setIsCheckingSession(false));
    }, []);

    const toggleTheme = () => setTheme((previous) => (previous === 'dark' ? 'light' : 'dark'));

    if (isCheckingSession) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <LoaderCircle className="text-muted-foreground size-6 animate-spin" />
            </div>
        );
    }

    return (
        <TooltipProvider>
            {user ? (
                <AdminShell
                    user={user}
                    theme={theme}
                    onToggleTheme={toggleTheme}
                    onSetTheme={setTheme}
                    onUserUpdated={setUser}
                    onLoggedOut={() => setUser(null)}
                />
            ) : (
                <LoginPage onLoggedIn={setUser} />
            )}
            <Toaster theme={theme} />
        </TooltipProvider>
    );
}
