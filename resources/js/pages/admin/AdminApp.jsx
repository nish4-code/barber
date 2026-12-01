import { useEffect, useState } from 'react';
import { CalendarDays, Clock, ExternalLink, FileText, LayoutDashboard, LoaderCircle, LogOut, Scissors } from 'lucide-react';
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
import { ServicesPage } from '@/pages/admin/ServicesPage';

const sections = [
    { id: 'dashboard', label: 'Resumen', icon: LayoutDashboard, component: DashboardPage },
    { id: 'bookings', label: 'Reservas', icon: CalendarDays, component: BookingsPage },
    { id: 'services', label: 'Servicios', icon: Scissors, component: ServicesPage },
    { id: 'content', label: 'Contenido de la landing', icon: FileText, component: ContentPage },
    { id: 'hours', label: 'Horarios', icon: Clock, component: HoursPage },
];

function AdminShell({ user, onLoggedOut }) {
    const [activeSectionId, setActiveSectionId] = useState('dashboard');
    const activeSection = sections.find((section) => section.id === activeSectionId);
    const ActiveComponent = activeSection.component;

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
                                            onClick={() => setActiveSectionId(section.id)}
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
                <header className="flex h-14 items-center gap-3 border-b px-4">
                    <SidebarTrigger />
                    <Separator orientation="vertical" className="h-5" />
                    <h1 className="text-sm font-medium">{activeSection.label}</h1>
                </header>
                <main className="p-4 md:p-6">
                    <ActiveComponent />
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}

export function AdminApp() {
    const [user, setUser] = useState(null);
    const [isCheckingSession, setIsCheckingSession] = useState(true);

    useEffect(() => {
        apiGet('/api/v1/admin/me')
            .then((payload) => setUser(payload.data))
            .catch(() => setUser(null))
            .finally(() => setIsCheckingSession(false));
    }, []);

    if (isCheckingSession) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <LoaderCircle className="text-muted-foreground size-6 animate-spin" />
            </div>
        );
    }

    return (
        <TooltipProvider>
            {user ? <AdminShell user={user} onLoggedOut={() => setUser(null)} /> : <LoginPage onLoggedIn={setUser} />}
            <Toaster />
        </TooltipProvider>
    );
}
