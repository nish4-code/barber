import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, CalendarCheck, CheckCheck, RefreshCw } from 'lucide-react';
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
import { apiGet } from '@/lib/api';
import { bookingStatusLabels, formatDateTime } from '@/lib/format';

const POLL_INTERVAL_MS = 60000;
const LAST_SEEN_KEY = 'barber-admin-last-seen-booking';

const readLastSeenId = () => Number(localStorage.getItem(LAST_SEEN_KEY) ?? '0');

export function AdminNotifications({ onOpenBookings }) {
    const [data, setData] = useState({ pending_count: 0, latest_id: 0, items: [] });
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
    const maxItemId = data.items.reduce((max, item) => Math.max(max, item.id), data.latest_id);

    const markAllAsRead = (showFeedback = false) => {
        localStorage.setItem(LAST_SEEN_KEY, String(maxItemId));
        setLastSeenId(maxItemId);

        if (showFeedback) {
            toast.success('Notificaciones marcadas como leídas.');
        }
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Notificaciones" className="relative">
                    <Bell className="size-4" />
                    {unseenItemsCount > 0 && (
                        <span className="bg-primary text-primary-foreground absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-4 font-semibold tabular-nums">
                            {unseenItemsCount > 9 ? '9+' : unseenItemsCount}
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
                    {unseenItemsCount > 0 ? (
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
