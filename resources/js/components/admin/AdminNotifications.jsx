import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Bell, CalendarCheck, CheckCheck, CheckCircle2, Info, Megaphone, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { apiGet, apiPost } from '@/lib/api';
import { bookingStatusLabels, formatDateTime } from '@/lib/format';

const POLL_INTERVAL_MS = 60000;
const LAST_SEEN_KEY = 'barber-admin-last-seen-booking';

const announcementStyles = {
    info: { icon: Info, className: 'text-primary' },
    warning: { icon: AlertTriangle, className: 'text-amber-500' },
    success: { icon: CheckCircle2, className: 'text-emerald-500' },
};

const readLastSeenId = () => localStorage.getItem(LAST_SEEN_KEY) ?? '';

export function AdminNotifications({ onOpenBookings }) {
    const [data, setData] = useState({
        pending_count: 0,
        latest_id: '',
        items: [],
        announcements: [],
        unread_announcements_count: 0,
    });
    const [lastSeenId, setLastSeenId] = useState(readLastSeenId);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const previousLatestIdRef = useRef(null);

    const fetchNotifications = useCallback(async ({ showSpinner = false, notifyNew = false } = {}) => {
        if (showSpinner) {
            setIsRefreshing(true);
        }

        try {
            const payload = await apiGet('/api/v1/admin/notifications');
            const nextData = payload.data;

            if (
                notifyNew &&
                previousLatestIdRef.current !== null &&
                nextData.latest_id > previousLatestIdRef.current
            ) {
                const newest = nextData.items[0];
                toast.info(
                    newest
                        ? `Nueva reserva de ${newest.customer_name} (${newest.service_name})`
                        : 'Tienes una nueva reserva.'
                );
            }

            previousLatestIdRef.current = nextData.latest_id;
            setData(nextData);
        } catch {
        } finally {
            if (showSpinner) {
                setIsRefreshing(false);
            }
        }
    }, []);

    useEffect(() => {
        fetchNotifications();
        const intervalId = setInterval(() => fetchNotifications({ notifyNew: true }), POLL_INTERVAL_MS);

        return () => clearInterval(intervalId);
    }, [fetchNotifications]);

    const unseenItemsCount = data.items.filter((item) => item.id > lastSeenId).length;
    const unseenAnnouncements = data.announcements.filter((announcement) => !announcement.is_read);
    const totalUnseenCount = unseenItemsCount + unseenAnnouncements.length;
    const maxItemId = data.items.reduce((max, item) => (item.id > max ? item.id : max), data.latest_id);

    const applyReadAnnouncements = (ids) => {
        setData((previous) => {
            const announcements = previous.announcements.map((announcement) =>
                ids.includes(announcement.id) ? { ...announcement, is_read: true } : announcement
            );

            return {
                ...previous,
                announcements,
                unread_announcements_count: announcements.filter((announcement) => !announcement.is_read).length,
            };
        });
    };

    const markAnnouncementAsRead = async (announcement) => {
        if (announcement.is_read) {
            return;
        }

        applyReadAnnouncements([announcement.id]);

        try {
            await apiPost('/api/v1/admin/notifications/announcements/read', { ids: [announcement.id] });
        } catch {
            fetchNotifications();
        }
    };

    const markAllAsRead = async (showFeedback = false) => {
        localStorage.setItem(LAST_SEEN_KEY, String(maxItemId));
        setLastSeenId(maxItemId);

        const unreadIds = unseenAnnouncements.map((announcement) => announcement.id);

        if (unreadIds.length > 0) {
            applyReadAnnouncements(unreadIds);

            try {
                await apiPost('/api/v1/admin/notifications/announcements/read', { ids: unreadIds });
            } catch {
                fetchNotifications();
            }
        }

        if (showFeedback) {
            toast.success('Notificaciones marcadas como leídas.');
        }
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Notificaciones" className="relative">
                    <Bell className="size-4" />
                    {totalUnseenCount > 0 && (
                        <span className="bg-primary text-primary-foreground absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-4 font-semibold tabular-nums">
                            {totalUnseenCount > 9 ? '9+' : totalUnseenCount}
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" collisionPadding={12} className="w-[calc(100vw-24px)] max-w-80">
                <DropdownMenuLabel className="flex items-center justify-between gap-2">
                    <div className="grid">
                        <span>Notificaciones</span>
                        <span className="text-muted-foreground text-[11px] font-normal">
                            Actualización automática cada 1 min
                        </span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Actualizar notificaciones"
                            className="size-7"
                            onClick={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                                fetchNotifications({ showSpinner: true });
                            }}
                        >
                            <RefreshCw className={`size-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                        </Button>
                        {unseenItemsCount > 0 && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Marcar todas como leídas"
                                title="Marcar todas como leídas"
                                className="size-7"
                                onClick={(event) => {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    markAllAsRead(true);
                                }}
                            >
                                <CheckCheck className="size-3.5" />
                            </Button>
                        )}
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                {data.announcements.length > 0 && (
                    <>
                        <div className="flex items-center gap-2 px-3 py-1.5">
                            <Megaphone className="text-muted-foreground size-3.5" />
                            <span className="text-muted-foreground text-[11px] font-medium tracking-wide uppercase">
                                Comunicados
                            </span>
                        </div>
                        <div className="max-h-64 overflow-y-auto">
                            {data.announcements.map((announcement) => {
                                const style = announcementStyles[announcement.level] ?? announcementStyles.info;
                                const Icon = style.icon;

                                return (
                                    <DropdownMenuItem
                                        key={announcement.id}
                                        onSelect={() => markAnnouncementAsRead(announcement)}
                                        className={`flex cursor-pointer items-start gap-2 py-2.5 ${
                                            announcement.is_read ? '' : 'bg-primary/5'
                                        }`}
                                    >
                                        <Icon className={`mt-0.5 size-4 shrink-0 ${style.className}`} />
                                        <div className="grid min-w-0 gap-0.5">
                                            <div className="flex items-center gap-2">
                                                <span className="truncate text-sm font-medium">
                                                    {announcement.title}
                                                </span>
                                                {!announcement.is_read && (
                                                    <Badge className="px-1.5 py-0 text-[10px]">Nuevo</Badge>
                                                )}
                                            </div>
                                            <span className="text-muted-foreground line-clamp-2 text-xs">
                                                {announcement.body}
                                            </span>
                                            <span className="text-muted-foreground text-[10px]">
                                                {announcement.level_label} · {formatDateTime(announcement.published_at)}
                                            </span>
                                        </div>
                                    </DropdownMenuItem>
                                );
                            })}
                        </div>
                        <DropdownMenuSeparator />
                    </>
                )}

                {data.items.length === 0 ? (
                    <div className="text-muted-foreground px-3 py-6 text-center text-xs">
                        No hay reservas pendientes o recientes.
                    </div>
                ) : (
                    <div className="max-h-80 overflow-y-auto">
                        {data.items.map((item) => {
                            const isUnread = item.id > lastSeenId;

                            return (
                                <DropdownMenuItem
                                    key={item.id}
                                    onSelect={() => {
                                        markAllAsRead(false);
                                        onOpenBookings();
                                    }}
                                    className={`flex cursor-pointer items-start justify-between gap-2 py-2.5 ${
                                        isUnread ? 'bg-primary/5' : ''
                                    }`}
                                >
                                    <div className="flex min-w-0 items-start gap-2">
                                        <CalendarCheck
                                            className={`mt-0.5 size-4 shrink-0 ${
                                                isUnread ? 'text-primary' : 'text-muted-foreground'
                                            }`}
                                        />
                                        <div className="min-w-0">
                                            <span className="block truncate text-sm font-medium">
                                                {item.customer_name}
                                            </span>
                                            <span className="text-muted-foreground block truncate text-xs">
                                                {item.service_name} · {formatDateTime(item.starts_at)}
                                            </span>
                                        </div>
                                    </div>
                                    <Badge variant={item.status === 'pending' ? 'default' : 'secondary'}>
                                        {bookingStatusLabels[item.status]}
                                    </Badge>
                                </DropdownMenuItem>
                            );
                        })}
                    </div>
                )}

                <DropdownMenuSeparator />
                <div className="flex items-center justify-between gap-1 p-1">
                    {totalUnseenCount > 0 ? (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                                markAllAsRead(true);
                            }}
                        >
                            <CheckCheck className="size-3.5" />
                            Marcar leídas
                        </Button>
                    ) : (
                        <span className="text-muted-foreground px-2 text-[11px]">Todo al día</span>
                    )}
                    <DropdownMenuItem
                        onSelect={onOpenBookings}
                        className="text-primary cursor-pointer px-2 py-1 text-xs font-medium"
                    >
                        Ver reservas
                    </DropdownMenuItem>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
