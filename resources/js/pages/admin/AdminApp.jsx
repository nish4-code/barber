import { useEffect, useState } from 'react';
import {
    CalendarDays,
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
} from 'lucide-react';
import { AdminNotifications } from '@/components/admin/AdminNotifications';
import { AdminSearch } from '@/components/admin/AdminSearch';
import { Button } from '@/components/ui/button';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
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
import { ContentPage } from '@/pages/admin/ContentPage';
import { DashboardPage } from '@/pages/admin/DashboardPage';
import { HoursPage } from '@/pages/admin/HoursPage';
import { LoginPage } from '@/pages/admin/LoginPage';
import { ProfilePage } from '@/pages/admin/ProfilePage';
import { ReportsPage } from '@/pages/admin/ReportsPage';
import { ServicesPage } from '@/pages/admin/ServicesPage';

const THEME_STORAGE_KEY = 'barber-admin-theme';

const sections = [
    { id: 'dashboard', path: '/admin/resumen', label: 'Resumen', icon: LayoutDashboard, component: DashboardPage },
    { id: 'bookings', path: '/admin/reservas', label: 'Reservas', icon: CalendarDays, component: BookingsPage },
    { id: 'reports', path: '/admin/reportes', label: 'Reportes', icon: FileBarChart2, component: ReportsPage },
    { id: 'services', path: '/admin/servicios', label: 'Servicios', icon: Scissors, component: ServicesPage },
    { id: 'content', path: '/admin/contenido', label: 'Contenido de la landing', icon: FileText, component: ContentPage },
    { id: 'hours', path: '/admin/horarios', label: 'Horarios', icon: Clock, component: HoursPage },
    { id: 'profile', path: '/admin/perfil', label: 'Mi perfil', icon: UserCog, component: ProfilePage },
];

const readInitialTheme = () => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);

    return saved === 'light' ? 'light' : 'dark';
};

const resolveSectionFromPath = (pathname) => {
    const normalized = pathname.replace(/\/+$/, '');
    const matched = sections.find((section) => section.path === normalized);

    return matched ? matched.id : 'dashboard';
};

function AdminShell({ user, theme, onToggleTheme, onUserUpdated, onLoggedOut }) {
    const [activeSectionId, setActiveSectionId] = useState(() => resolveSectionFromPath(window.location.pathname));
    const activeSection = sections.find((section) => section.id === activeSectionId) ?? sections[0];
    const ActiveComponent = activeSection.component;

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
                    <span className="font-semibold">Barber Studio</span>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {sections.map((section) => (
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
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild>
                                        <a href="/" target="_blank" rel="noreferrer">
                                            <ExternalLink />
                                            <span>Ver landing</span>
                                        </a>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>
                <SidebarFooter className="gap-2 p-4">
                    <span className="text-muted-foreground truncate text-xs">{user.email}</span>
                    <Button variant="outline" size="sm" onClick={logout}>
                        <LogOut />
                        Cerrar sesión
                    </Button>
                </SidebarFooter>
            </Sidebar>
            <SidebarInset>
                <header className="bg-background/95 sticky top-0 z-30 flex h-14 items-center gap-3 border-b px-4 backdrop-blur">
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
                    </div>
                </header>
                <main className="p-4 md:p-6">
                    <ActiveComponent user={user} onUserUpdated={onUserUpdated} />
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
