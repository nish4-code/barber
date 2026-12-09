import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    Ban,
    CalendarDays,
    Check,
    ChevronLeft,
    ChevronRight,
    Clock,
    MessageCircle,
    Phone,
    Plus,
    Scissors,
    XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { NewBookingDialog } from '@/components/admin/NewBookingDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiGet, apiPut } from '@/lib/api';
import { bookingStatusLabels, formatMoney } from '@/lib/format';

const HOUR_HEIGHT = 68;

const toDateKey = (date) => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${date.getFullYear()}-${month}-${day}`;
};

const startOfWeekMonday = (baseDate) => {
    const date = new Date(baseDate);
    date.setHours(0, 0, 0, 0);
    const day = date.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    date.setDate(date.getDate() + diff);

    return date;
};

const addDays = (date, count) => {
    const next = new Date(date);
    next.setDate(next.getDate() + count);

    return next;
};

const formatTime = (isoString) =>
    new Date(isoString).toLocaleTimeString('es-PE', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });

const minutesFromIso = (isoString) => {
    const date = new Date(isoString);

    return date.getHours() * 60 + date.getMinutes();
};

const minutesFromHHMM = (hhmm) => {
    if (!hhmm) {
        return 0;
    }

    const [hour, minute] = hhmm.split(':').map(Number);

    return hour * 60 + minute;
};

const statusBlockClasses = {
    pending:
        'border-amber-500/50 border-l-amber-500 bg-amber-50 text-amber-950 hover:bg-amber-100/90 dark:bg-[#2f2618] dark:text-amber-50 dark:hover:bg-[#3a2f1d]',
    confirmed:
        'border-primary/50 border-l-primary bg-orange-50 text-stone-900 hover:bg-orange-100/90 dark:bg-[#302019] dark:text-orange-50 dark:hover:bg-[#3c281f]',
    completed:
        'border-emerald-500/50 border-l-emerald-500 bg-emerald-50 text-emerald-950 hover:bg-emerald-100/90 dark:bg-[#192b22] dark:text-emerald-50 dark:hover:bg-[#20372b]',
    cancelled:
        'border-red-500/40 border-l-red-500 bg-red-50/90 text-muted-foreground line-through opacity-75 dark:bg-[#2d1a1a]',
};

const layoutOverlappingBookings = (bookings) => {
    const sorted = bookings
        .map((booking) => {
            const startMin = minutesFromIso(booking.starts_at);
            const rawEndMin = minutesFromIso(booking.ends_at);
            const endMin = Math.max(startMin + 35, rawEndMin);

            return { booking, startMin, endMin };
        })
        .sort((a, b) => a.startMin - b.startMin || b.endMin - a.endMin);

    const clusters = [];
    let currentCluster = [];
    let clusterMaxEnd = -1;

    for (const item of sorted) {
        if (currentCluster.length === 0 || item.startMin < clusterMaxEnd) {
            currentCluster.push(item);
            clusterMaxEnd = Math.max(clusterMaxEnd, item.endMin);
        } else {
            clusters.push(currentCluster);
            currentCluster = [item];
            clusterMaxEnd = item.endMin;
        }
    }

    if (currentCluster.length > 0) {
        clusters.push(currentCluster);
    }

    const positioned = [];

    for (const cluster of clusters) {
        const laneEnds = [];
        const assigned = [];

        for (const item of cluster) {
            let laneIndex = laneEnds.findIndex((endMin) => endMin <= item.startMin);

            if (laneIndex === -1) {
                laneIndex = laneEnds.length;
                laneEnds.push(item.endMin);
            } else {
                laneEnds[laneIndex] = item.endMin;
            }

            assigned.push({ ...item, laneIndex });
        }

        const laneCount = Math.max(1, laneEnds.length);

        for (const item of assigned) {
            positioned.push({ ...item, laneCount });
        }
    }

    return positioned;
};

const buildWhatsAppLink = (booking) => {
    const digits = String(booking.customer_phone ?? '').replace(/\D/g, '');
    const dateLabel = new Date(booking.starts_at).toLocaleDateString('es-PE', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });
    const text = `Hola ${booking.customer_name}, te escribimos para confirmar tu cita de ${booking.service_name} el ${dateLabel} a las ${formatTime(booking.starts_at)}.`;

    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
};

export function CalendarPage() {
    const [viewMode, setViewMode] = useState(() => (window.innerWidth < 768 ? 'day' : 'week'));
    const [anchorDate, setAnchorDate] = useState(() => {
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        return now;
    });
    const [calendarData, setCalendarData] = useState(null);
    const [services, setServices] = useState([]);
    const [isNewOpen, setIsNewOpen] = useState(false);
    const [prefill, setPrefill] = useState({ date: '', time: '' });
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
    const scrollContainerRef = useRef(null);
    const dayColumnRefs = useRef({});

    const weekDays = useMemo(() => {
        const monday = startOfWeekMonday(anchorDate);
        return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
    }, [anchorDate]);

    const days = useMemo(() => {
        if (viewMode === 'day') {
            return [anchorDate];
        }

        return weekDays;
    }, [anchorDate, viewMode, weekDays]);

    const fromKey = toDateKey(days[0]);
    const toKey = toDateKey(days[days.length - 1]);
    const now = new Date();
    const todayKey = toDateKey(now);
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    useEffect(() => {
        apiGet('/api/v1/admin/services')
            .then((payload) => setServices(payload.data))
            .catch(() => {});
    }, []);

    const loadCalendar = useCallback(() => {
        setCalendarData(null);

        return apiGet(`/api/v1/admin/calendar?from=${fromKey}&to=${toKey}`)
            .then((payload) => setCalendarData(payload.data))
            .catch((error) => toast.error(error.message));
    }, [fromKey, toKey]);

    useEffect(() => {
        loadCalendar();
    }, [loadCalendar]);

    useEffect(() => {
        if (viewMode !== 'week' || !calendarData) {
            return;
        }

        const container = scrollContainerRef.current;

        if (!container || container.scrollWidth <= container.clientWidth) {
            return;
        }

        const targetKey = days.some((day) => toDateKey(day) === todayKey) ? todayKey : toDateKey(anchorDate);
        const targetNode = dayColumnRefs.current[targetKey];

        if (!targetNode) {
            return;
        }

        const hourColumnWidth = 64;
        const availableWidth = container.clientWidth - hourColumnWidth;
        const centeredLeft = targetNode.offsetLeft - hourColumnWidth - Math.max(0, (availableWidth - targetNode.offsetWidth) / 2);

        container.scrollTo({
            left: Math.max(0, centeredLeft),
            behavior: 'smooth',
        });
    }, [viewMode, calendarData, days, todayKey, anchorDate]);

    const { startHour, endHour, hoursList } = useMemo(() => {
        let minH = 9;
        let maxH = 21;

        if (calendarData) {
            const openHours = calendarData.business_hours.filter((hour) => !hour.is_closed && hour.opens_at && hour.closes_at);

            if (openHours.length > 0) {
                minH = Math.min(...openHours.map((hour) => Math.floor(minutesFromHHMM(hour.opens_at) / 60)));
                maxH = Math.max(...openHours.map((hour) => Math.ceil(minutesFromHHMM(hour.closes_at) / 60)));
            }

            calendarData.bookings.forEach((booking) => {
                const start = Math.floor(minutesFromIso(booking.starts_at) / 60);
                const end = Math.ceil(minutesFromIso(booking.ends_at) / 60);
                if (start < minH) {
                    minH = start;
                }
                if (end > maxH) {
                    maxH = end;
                }
            });
        }

        minH = Math.max(6, Math.min(minH, 10));
        maxH = Math.min(23, Math.max(maxH, 20));

        return {
            startHour: minH,
            endHour: maxH,
            hoursList: Array.from({ length: maxH - minH }, (_, index) => minH + index),
        };
    }, [calendarData]);

    const totalGridHeight = hoursList.length * HOUR_HEIGHT;

    const shiftRange = (direction) => {
        const step = viewMode === 'week' ? 7 : 1;
        setAnchorDate((previous) => addDays(previous, direction * step));
    };

    const openNewAt = (dateKey, time = '') => {
        setPrefill({ date: dateKey, time });
        setIsNewOpen(true);
    };

    const updateBookingStatus = async (status) => {
        if (!selectedBooking) {
            return;
        }

        setIsUpdatingStatus(true);

        try {
            await apiPut(`/api/v1/admin/bookings/${selectedBooking.id}`, {
                status,
                notes: selectedBooking.notes,
            });
            toast.success('Estado actualizado.');
            setSelectedBooking(null);
            await loadCalendar();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsUpdatingStatus(false);
        }
    };

    const rangeLabel =
        viewMode === 'day'
            ? anchorDate.toLocaleDateString('es-PE', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
              })
            : `${days[0].toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })} – ${days[
                  days.length - 1
              ].toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })}`;

    const nowOffsetPx = ((nowMinutes - startHour * 60) / 60) * HOUR_HEIGHT;
    const isNowInGrid = nowMinutes >= startHour * 60 && nowMinutes <= endHour * 60;

    return (
        <div className="grid gap-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="grid gap-1">
                    <h2 className="text-xl font-semibold tracking-tight">Agenda visual</h2>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                        <span className="text-muted-foreground font-medium capitalize">{rangeLabel}</span>
                        <span className="text-muted-foreground hidden items-center gap-3 md:inline-flex">
                            <span className="inline-flex items-center gap-1.5">
                                <span className="size-2 rounded-full bg-amber-400" /> Pendiente
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="bg-primary size-2 rounded-full" /> Confirmada
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="size-2 rounded-full bg-emerald-500" /> Completada
                            </span>
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Tabs value={viewMode} onValueChange={setViewMode}>
                        <TabsList>
                            <TabsTrigger value="week">Semana</TabsTrigger>
                            <TabsTrigger value="day">Día</TabsTrigger>
                        </TabsList>
                    </Tabs>

                    <div className="flex items-center gap-1">
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="size-9"
                            aria-label="Anterior"
                            onClick={() => shiftRange(-1)}
                        >
                            <ChevronLeft className="size-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-9"
                            onClick={() => {
                                const current = new Date();
                                current.setHours(0, 0, 0, 0);
                                setAnchorDate(current);
                            }}
                        >
                            <CalendarDays className="size-3.5" />
                            Hoy
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="size-9"
                            aria-label="Siguiente"
                            onClick={() => shiftRange(1)}
                        >
                            <ChevronRight className="size-4" />
                        </Button>
                    </div>

                    <Button
                        onClick={() =>
                            openNewAt(toDateKey(anchorDate) >= todayKey ? toDateKey(anchorDate) : todayKey, '')
                        }
                    >
                        <Plus className="size-4" />
                        Nueva cita
                    </Button>
                </div>
            </div>

            {viewMode === 'day' && (
                <div className="bg-card grid grid-cols-7 gap-1 rounded-xl border p-1.5 shadow-sm">
                    {weekDays.map((day) => {
                        const key = toDateKey(day);
                        const isSelected = key === toDateKey(anchorDate);
                        const isToday = key === todayKey;

                        return (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setAnchorDate(day)}
                                className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-lg py-2 text-center transition-colors ${
                                    isSelected
                                        ? 'bg-primary text-primary-foreground'
                                        : isToday
                                          ? 'bg-primary/10 text-primary hover:bg-primary/15'
                                          : 'text-foreground hover:bg-muted'
                                }`}
                            >
                                <span
                                    className={`text-[10px] font-medium uppercase ${
                                        isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground'
                                    }`}
                                >
                                    {day.toLocaleDateString('es-PE', { weekday: 'short' }).replace('.', '')}
                                </span>
                                <span className="text-sm font-semibold tabular-nums">{day.getDate()}</span>
                            </button>
                        );
                    })}
                </div>
            )}

            {calendarData === null ? (
                <Skeleton className="h-[640px] w-full rounded-xl" />
            ) : (
                <div ref={scrollContainerRef} className="bg-card overflow-x-auto rounded-xl border shadow-sm">
                    <div className={viewMode === 'week' ? 'min-w-[820px]' : 'w-full'}>
                        <div
                            className="bg-muted/35 sticky top-0 z-20 grid border-b"
                            style={{
                                gridTemplateColumns: `64px repeat(${days.length}, minmax(0, 1fr))`,
                            }}
                        >
                            <div className="bg-card text-muted-foreground sticky left-0 z-30 flex items-center justify-center border-r py-3 text-[11px] font-medium">
                                Hora
                            </div>
                            {days.map((day) => {
                                const key = toDateKey(day);
                                const isToday = key === todayKey;
                                const dayBookingsCount = calendarData.bookings.filter(
                                    (booking) =>
                                        toDateKey(new Date(booking.starts_at)) === key &&
                                        booking.status !== 'cancelled'
                                ).length;
                                const businessHour = calendarData.business_hours.find(
                                    (hour) => hour.day_of_week === day.getDay()
                                );
                                const isClosed = businessHour?.is_closed ?? false;

                                return (
                                    <div
                                        key={key}
                                        ref={(node) => {
                                            if (node) {
                                                dayColumnRefs.current[key] = node;
                                            }
                                        }}
                                        className={`flex items-center justify-between gap-2 border-r px-3 py-2.5 last:border-r-0 ${
                                            isToday ? 'bg-primary/10' : ''
                                        }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <span
                                                className={`flex size-8 items-center justify-center rounded-full text-sm font-semibold tabular-nums ${
                                                    isToday
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'text-foreground'
                                                }`}
                                            >
                                                {day.getDate()}
                                            </span>
                                            <div className="grid">
                                                <span className="text-muted-foreground text-[11px] font-medium uppercase">
                                                    {day.toLocaleDateString('es-PE', { weekday: 'short' })}
                                                </span>
                                                <span className="text-muted-foreground text-[10px]">
                                                    {isClosed
                                                        ? 'Cerrado'
                                                        : dayBookingsCount > 0
                                                          ? `${dayBookingsCount} ${dayBookingsCount === 1 ? 'cita' : 'citas'}`
                                                          : 'Libre'}
                                                </span>
                                            </div>
                                        </div>
                                        {key >= todayKey && !isClosed && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="size-7"
                                                aria-label={`Agregar cita el ${key}`}
                                                onClick={() => openNewAt(key, '')}
                                            >
                                                <Plus className="size-3.5" />
                                            </Button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div
                            className="relative grid"
                            style={{
                                gridTemplateColumns: `64px repeat(${days.length}, minmax(0, 1fr))`,
                                height: `${totalGridHeight}px`,
                            }}
                        >
                            <div className="bg-card sticky left-0 z-20 border-r">
                                {hoursList.map((hour, index) => (
                                    <div
                                        key={hour}
                                        style={{ top: `${index * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}
                                        className="text-muted-foreground absolute inset-x-0 flex items-start justify-end border-b pr-2.5 pt-1 text-[11px] font-medium tabular-nums"
                                    >
                                        {String(hour).padStart(2, '0')}:00
                                    </div>
                                ))}
                            </div>

                            {days.map((day) => {
                                const key = toDateKey(day);
                                const isToday = key === todayKey;
                                const businessHour = calendarData.business_hours.find(
                                    (hour) => hour.day_of_week === day.getDay()
                                );
                                const isClosed = businessHour?.is_closed ?? false;
                                const dayBookings = calendarData.bookings.filter(
                                    (booking) => toDateKey(new Date(booking.starts_at)) === key
                                );
                                const dayBlocks = calendarData.blocked_slots.filter((slot) => slot.date === key);
                                const fullDayBlock = dayBlocks.find((slot) => slot.is_full_day);
                                const partialBlocks = dayBlocks.filter((slot) => !slot.is_full_day);

                                return (
                                    <div
                                        key={key}
                                        className={`relative border-r last:border-r-0 ${
                                            isClosed || fullDayBlock ? 'bg-muted/30' : ''
                                        }`}
                                    >
                                        {hoursList.map((hour, index) => {
                                            const slotTime = `${String(hour).padStart(2, '0')}:00`;
                                            const isPastSlot =
                                                key < todayKey || (isToday && hour * 60 + 59 < nowMinutes);
                                            const canBookSlot = !isClosed && !fullDayBlock && !isPastSlot;

                                            return (
                                                <div
                                                    key={hour}
                                                    style={{
                                                        top: `${index * HOUR_HEIGHT}px`,
                                                        height: `${HOUR_HEIGHT}px`,
                                                    }}
                                                    className="border-border/70 absolute inset-x-0 border-b"
                                                >
                                                    <div className="border-border/30 pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed" />
                                                    {canBookSlot && (
                                                        <button
                                                            type="button"
                                                            onClick={() => openNewAt(key, slotTime)}
                                                            aria-label={`Crear cita ${key} a las ${slotTime}`}
                                                            className="hover:bg-primary/5 group flex size-full cursor-pointer items-start justify-end border-0 bg-transparent p-1.5 text-[10px] transition-colors"
                                                        >
                                                            <span className="text-primary opacity-0 transition-opacity group-hover:opacity-100">
                                                                + {slotTime}
                                                            </span>
                                                        </button>
                                                    )}
                                                </div>
                                            );
                                        })}

                                        {fullDayBlock && (
                                            <div className="bg-destructive/10 text-destructive border-destructive/30 absolute inset-x-1.5 top-2 z-10 flex items-center gap-1.5 rounded-md border px-2.5 py-2 text-xs font-medium">
                                                <Ban className="size-3.5 shrink-0" />
                                                <span className="truncate">{fullDayBlock.reason}</span>
                                            </div>
                                        )}

                                        {partialBlocks.map((block) => {
                                            const startMin = minutesFromHHMM(block.starts_at_time);
                                            const endMin = minutesFromHHMM(block.ends_at_time);
                                            const topPx = Math.max(0, ((startMin - startHour * 60) / 60) * HOUR_HEIGHT);
                                            const heightPx = Math.max(28, ((endMin - startMin) / 60) * HOUR_HEIGHT);

                                            return (
                                                <div
                                                    key={block.id}
                                                    style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                                                    className="bg-destructive/10 text-destructive border-destructive/30 absolute inset-x-1 z-10 flex items-center gap-1.5 overflow-hidden rounded-md border border-dashed px-2 text-xs font-medium"
                                                >
                                                    <Ban className="size-3 shrink-0" />
                                                    <span className="truncate">
                                                        {block.reason} ({block.starts_at_time}–{block.ends_at_time})
                                                    </span>
                                                </div>
                                            );
                                        })}

                                        {layoutOverlappingBookings(dayBookings).map(
                                            ({ booking, startMin, endMin, laneIndex, laneCount }) => {
                                                const duration = Math.max(30, endMin - startMin);
                                                const topPx = Math.max(
                                                    0,
                                                    ((startMin - startHour * 60) / 60) * HOUR_HEIGHT
                                                );
                                                const heightPx = Math.max(38, (duration / 60) * HOUR_HEIGHT - 3);
                                                const widthPercent = 100 / laneCount;
                                                const leftPercent = laneIndex * widthPercent;

                                                return (
                                                    <button
                                                        key={booking.id}
                                                        type="button"
                                                        onClick={() => setSelectedBooking(booking)}
                                                        style={{
                                                            top: `${topPx + 1}px`,
                                                            height: `${heightPx}px`,
                                                            left: `calc(${leftPercent}% + 2px)`,
                                                            width: `calc(${widthPercent}% - 4px)`,
                                                        }}
                                                        className={`absolute z-10 flex cursor-pointer flex-col justify-start overflow-hidden rounded-md border border-l-3 px-1.5 py-1 text-left shadow-xs transition-all ${
                                                            statusBlockClasses[booking.status] ?? 'bg-card'
                                                        }`}
                                                    >
                                                        <span className="truncate text-[10px] font-semibold leading-tight tabular-nums">
                                                            {formatTime(booking.starts_at)}–{formatTime(booking.ends_at)}
                                                        </span>
                                                        <span className="truncate text-[11px] font-semibold leading-tight">
                                                            {booking.customer_name}
                                                        </span>
                                                        {heightPx >= 54 && laneCount <= 2 && (
                                                            <span className="text-muted-foreground truncate text-[10px]">
                                                                {booking.service_name}
                                                            </span>
                                                        )}
                                                    </button>
                                                );
                                            }
                                        )}

                                        {isToday && isNowInGrid && (
                                            <div
                                                style={{ top: `${nowOffsetPx}px` }}
                                                className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
                                            >
                                                <span className="bg-primary -ml-1.5 size-2.5 rounded-full" />
                                                <span className="bg-primary h-[2px] flex-1" />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            <Dialog open={selectedBooking !== null} onOpenChange={(isOpen) => !isOpen && setSelectedBooking(null)}>
                <DialogContent className="sm:max-w-md">
                    {selectedBooking && (
                        <div className="grid gap-4">
                            <DialogHeader>
                                <DialogTitle className="flex items-center justify-between gap-2 pr-6">
                                    <span>{selectedBooking.customer_name}</span>
                                    <Badge variant="secondary">{bookingStatusLabels[selectedBooking.status]}</Badge>
                                </DialogTitle>
                                <DialogDescription>
                                    Reserva #{selectedBooking.reference_code ?? String(selectedBooking.id).slice(-6).toUpperCase()} · {formatTime(selectedBooking.starts_at)} –{' '}
                                    {formatTime(selectedBooking.ends_at)}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="bg-muted/30 grid gap-2 rounded-lg border p-3.5 text-xs">
                                <span className="flex items-center gap-2">
                                    <Scissors className="text-primary size-3.5" />
                                    <strong className="text-sm">{selectedBooking.service_name}</strong>
                                    {selectedBooking.service_price !== undefined && (
                                        <span className="text-muted-foreground">
                                            · {formatMoney(selectedBooking.service_price)}
                                        </span>
                                    )}
                                </span>
                                <span className="text-muted-foreground flex items-center gap-2">
                                    <Phone className="size-3.5" />
                                    {selectedBooking.customer_phone}
                                </span>
                                <span className="text-muted-foreground flex items-center gap-2">
                                    <Clock className="size-3.5" />
                                    {new Date(selectedBooking.starts_at).toLocaleDateString('es-PE', {
                                        weekday: 'long',
                                        day: 'numeric',
                                        month: 'long',
                                    })}
                                </span>
                                {selectedBooking.notes && (
                                    <p className="border-t pt-2 text-xs">{selectedBooking.notes}</p>
                                )}
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {selectedBooking.status !== 'confirmed' && (
                                    <Button
                                        size="sm"
                                        disabled={isUpdatingStatus}
                                        onClick={() => updateBookingStatus('confirmed')}
                                    >
                                        <Check className="size-3.5" />
                                        Confirmar
                                    </Button>
                                )}
                                {selectedBooking.status !== 'completed' && (
                                    <Button
                                        size="sm"
                                        variant="secondary"
                                        disabled={isUpdatingStatus}
                                        onClick={() => updateBookingStatus('completed')}
                                    >
                                        <Check className="size-3.5" />
                                        Completar
                                    </Button>
                                )}
                                {selectedBooking.status !== 'cancelled' && (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="text-destructive hover:text-destructive"
                                        disabled={isUpdatingStatus}
                                        onClick={() => updateBookingStatus('cancelled')}
                                    >
                                        <XCircle className="size-3.5" />
                                        Cancelar
                                    </Button>
                                )}
                            </div>

                            <DialogFooter className="sm:justify-between">
                                <Button variant="outline" size="sm" asChild>
                                    <a href={buildWhatsAppLink(selectedBooking)} target="_blank" rel="noreferrer">
                                        <MessageCircle className="size-4" />
                                        WhatsApp
                                    </a>
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => setSelectedBooking(null)}>
                                    Cerrar
                                </Button>
                            </DialogFooter>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <NewBookingDialog
                open={isNewOpen}
                onOpenChange={setIsNewOpen}
                services={services}
                initialDate={prefill.date}
                initialTime={prefill.time}
                onCreated={loadCalendar}
            />
        </div>
    );
}
