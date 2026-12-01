import { useEffect, useState } from 'react';
import { CalendarCheck2, CalendarOff, Clock, Copy, LoaderCircle, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { apiGet, apiPut } from '@/lib/api';
import { weekdayNames } from '@/lib/format';

const displayOrder = [1, 2, 3, 4, 5, 6, 0];
const shortLabels = ['DO', 'LU', 'MA', 'MI', 'JU', 'VI', 'SÁ'];

const durationMinutes = (opensAt, closesAt) => {
    if (!opensAt || !closesAt) {
        return 0;
    }

    const [openH, openM] = opensAt.split(':').map(Number);
    const [closeH, closeM] = closesAt.split(':').map(Number);
    const diff = closeH * 60 + closeM - (openH * 60 + openM);

    return diff > 0 ? diff : 0;
};

const formatDurationLabel = (minutes) => {
    if (minutes <= 0) {
        return 'Horario inválido';
    }

    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;

    return rest > 0 ? `${hours} h ${rest} min` : `${hours} h de atención`;
};

export function HoursPage() {
    const [hours, setHours] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        apiGet('/api/v1/admin/business-hours')
            .then((payload) => setHours(payload.data))
            .catch((error) => toast.error(error.message));
    }, []);

    const updateDay = (dayOfWeek, changes) =>
        setHours((previous) =>
            previous.map((hour) => (hour.day_of_week === dayOfWeek ? { ...hour, ...changes } : hour))
        );

    const copyToOpenDays = (sourceHour) => {
        setHours((previous) =>
            previous.map((hour) =>
                hour.is_closed
                    ? hour
                    : { ...hour, opens_at: sourceHour.opens_at, closes_at: sourceHour.closes_at }
            )
        );
        toast.info(`Horario de ${weekdayNames[sourceHour.day_of_week]} aplicado a todos los días abiertos.`);
    };

    const saveHours = async () => {
        setIsSaving(true);

        try {
            const payload = await apiPut('/api/v1/admin/business-hours', {
                hours: hours.map((hour) => ({
                    day_of_week: hour.day_of_week,
                    is_closed: hour.is_closed,
                    opens_at: hour.is_closed ? null : hour.opens_at,
                    closes_at: hour.is_closed ? null : hour.closes_at,
                })),
            });
            setHours(payload.data);
            toast.success('Horarios guardados.');
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    const openDays = hours ? hours.filter((hour) => !hour.is_closed) : [];
    const closedCount = hours ? hours.length - openDays.length : 0;
    const totalWeeklyHours = Math.round(
        openDays.reduce((sum, hour) => sum + durationMinutes(hour.opens_at, hour.closes_at), 0) / 60
    );

    return (
        <div className="grid gap-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="grid gap-1">
                    <h2 className="text-xl font-semibold tracking-tight">Horarios de atención</h2>
                    <p className="text-muted-foreground text-sm">
                        Define los días y franjas disponibles para reservar en la landing.
                    </p>
                </div>
                <Button onClick={saveHours} disabled={isSaving || hours === null}>
                    {isSaving ? <LoaderCircle className="animate-spin" /> : <Save />}
                    Guardar cambios
                </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
                <Card className="py-4">
                    <CardContent className="flex items-center gap-3 px-5">
                        <span className="bg-primary/15 text-primary flex size-10 items-center justify-center rounded-lg">
                            <CalendarCheck2 className="size-5" />
                        </span>
                        <div className="grid">
                            <span className="text-muted-foreground text-xs">Días abiertos</span>
                            <span className="text-xl font-semibold tabular-nums">{openDays.length} días</span>
                        </div>
                    </CardContent>
                </Card>
                <Card className="py-4">
                    <CardContent className="flex items-center gap-3 px-5">
                        <span className="bg-muted text-muted-foreground flex size-10 items-center justify-center rounded-lg">
                            <CalendarOff className="size-5" />
                        </span>
                        <div className="grid">
                            <span className="text-muted-foreground text-xs">Días de descanso</span>
                            <span className="text-xl font-semibold tabular-nums">{closedCount} días</span>
                        </div>
                    </CardContent>
                </Card>
                <Card className="py-4">
                    <CardContent className="flex items-center gap-3 px-5">
                        <span className="bg-primary/15 text-primary flex size-10 items-center justify-center rounded-lg">
                            <Clock className="size-5" />
                        </span>
                        <div className="grid">
                            <span className="text-muted-foreground text-xs">Cobertura semanal</span>
                            <span className="text-xl font-semibold tabular-nums">{totalWeeklyHours} horas</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-3">
                {hours === null &&
                    [0, 1, 2, 3, 4, 5, 6].map((index) => <Skeleton key={index} className="h-[74px] w-full rounded-xl" />)}

                {hours !== null &&
                    displayOrder.map((dayOfWeek) => {
                        const hour = hours.find((entry) => entry.day_of_week === dayOfWeek);

                        if (!hour) {
                            return null;
                        }

                        const dayDuration = durationMinutes(hour.opens_at, hour.closes_at);

                        return (
                            <div
                                key={dayOfWeek}
                                className={`flex flex-col gap-4 rounded-xl border p-4 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                                    hour.is_closed ? 'bg-muted/25' : 'bg-card'
                                }`}
                            >
                                <div className="flex items-center gap-3.5">
                                    <span
                                        className={`flex size-10 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${
                                            hour.is_closed
                                                ? 'bg-muted text-muted-foreground'
                                                : 'bg-primary/15 text-primary'
                                        }`}
                                    >
                                        {shortLabels[dayOfWeek]}
                                    </span>
                                    <div className="grid gap-0.5">
                                        <span className="text-sm font-semibold">{weekdayNames[dayOfWeek]}</span>
                                        <span className="text-muted-foreground text-xs">
                                            {hour.is_closed ? 'Sin atención al público' : formatDurationLabel(dayDuration)}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                                    {!hour.is_closed ? (
                                        <div className="flex items-center gap-2">
                                            <div className="relative">
                                                <Input
                                                    type="time"
                                                    aria-label={`Apertura ${weekdayNames[dayOfWeek]}`}
                                                    className="h-9 w-[124px] tabular-nums"
                                                    value={hour.opens_at ?? ''}
                                                    onChange={(event) =>
                                                        updateDay(dayOfWeek, { opens_at: event.target.value })
                                                    }
                                                />
                                            </div>
                                            <span className="text-muted-foreground text-xs font-medium">a</span>
                                            <div className="relative">
                                                <Input
                                                    type="time"
                                                    aria-label={`Cierre ${weekdayNames[dayOfWeek]}`}
                                                    className="h-9 w-[124px] tabular-nums"
                                                    value={hour.closes_at ?? ''}
                                                    onChange={(event) =>
                                                        updateDay(dayOfWeek, { closes_at: event.target.value })
                                                    }
                                                />
                                            </div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="text-muted-foreground hover:text-foreground size-8"
                                                aria-label={`Copiar horario de ${weekdayNames[dayOfWeek]} a días abiertos`}
                                                title="Aplicar este horario a todos los días abiertos"
                                                onClick={() => copyToOpenDays(hour)}
                                            >
                                                <Copy className="size-3.5" />
                                            </Button>
                                        </div>
                                    ) : (
                                        <Badge variant="secondary" className="font-normal">
                                            Cerrado
                                        </Badge>
                                    )}

                                    <div className="flex items-center gap-2 border-l pl-3">
                                        <Switch
                                            id={`open-${dayOfWeek}`}
                                            checked={!hour.is_closed}
                                            onCheckedChange={(isOpen) =>
                                                updateDay(dayOfWeek, {
                                                    is_closed: !isOpen,
                                                    opens_at: isOpen ? (hour.opens_at ?? '10:00') : hour.opens_at,
                                                    closes_at: isOpen ? (hour.closes_at ?? '20:00') : hour.closes_at,
                                                })
                                            }
                                        />
                                        <label
                                            htmlFor={`open-${dayOfWeek}`}
                                            className="text-muted-foreground w-14 cursor-pointer text-xs font-medium"
                                        >
                                            {hour.is_closed ? 'Cerrado' : 'Abierto'}
                                        </label>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
            </div>
        </div>
    );
}
