import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Ban, CalendarCheck2, CalendarOff, Clock, Copy, LoaderCircle, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { FormField } from '@/components/admin/FormField';
import { apiDelete, apiGet, apiPost, apiPut } from '@/lib/api';
import { weekdayNames } from '@/lib/format';

const displayOrder = [1, 2, 3, 4, 5, 6, 0];
const shortLabels = ['DO', 'LU', 'MA', 'MI', 'JU', 'VI', 'SÁ'];

const todayKey = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${now.getFullYear()}-${month}-${day}`;
};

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

const formatBlockDate = (dateKey) =>
    new Date(`${dateKey}T00:00:00`).toLocaleDateString('es-PE', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });

const serializeHours = (entries) =>
    JSON.stringify(
        (entries ?? [])
            .map((hour) => ({
                day_of_week: hour.day_of_week,
                is_closed: Boolean(hour.is_closed),
                opens_at: hour.is_closed ? null : (hour.opens_at || null),
                closes_at: hour.is_closed ? null : (hour.closes_at || null),
            }))
            .sort((a, b) => a.day_of_week - b.day_of_week)
    );

export function HoursPage() {
    const [hours, setHours] = useState(null);
    const [savedHours, setSavedHours] = useState(null);
    const [blockedSlots, setBlockedSlots] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isBlockDialogOpen, setIsBlockDialogOpen] = useState(false);
    const [isSavingBlock, setIsSavingBlock] = useState(false);
    const [blockForm, setBlockForm] = useState({
        date: todayKey(),
        is_full_day: true,
        starts_at_time: '13:00',
        ends_at_time: '14:00',
        reason: '',
    });

    const loadBlockedSlots = useCallback(() => {
        return apiGet('/api/v1/admin/blocked-slots')
            .then((payload) => setBlockedSlots(payload.data))
            .catch((error) => toast.error(error.message));
    }, []);

    useEffect(() => {
        apiGet('/api/v1/admin/business-hours')
            .then((payload) => {
                setHours(payload.data);
                setSavedHours(payload.data);
            })
            .catch((error) => toast.error(error.message));
        loadBlockedSlots();
    }, [loadBlockedSlots]);

    const hasUnsavedChanges = useMemo(
        () => hours !== null && savedHours !== null && serializeHours(hours) !== serializeHours(savedHours),
        [hours, savedHours]
    );

    useEffect(() => {
        if (!hasUnsavedChanges) {
            return undefined;
        }

        const handleBeforeUnload = (event) => {
            event.preventDefault();
            event.returnValue = '';
        };

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [hasUnsavedChanges]);

    const discardChanges = () => {
        if (savedHours) {
            setHours(savedHours);
            toast.info('Cambios descartados.');
        }
    };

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
        toast.info(
            `Horario de ${weekdayNames[sourceHour.day_of_week]} copiado a los días abiertos. Pulsa "Guardar cambios" para aplicarlo.`
        );
    };

    const saveHours = async () => {
        setIsSaving(true);

        try {
            const payload = await apiPut('/api/v1/admin/business-hours', {
                hours: hours.map((hour) => ({
                    day_of_week: hour.day_of_week,
                    is_closed: hour.is_closed,
                    opens_at: hour.is_closed ? null : (hour.opens_at || null),
                    closes_at: hour.is_closed ? null : (hour.closes_at || null),
                })),
            });
            setHours(payload.data);
            setSavedHours(payload.data);
            toast.success('Horarios guardados en la base de datos.');
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    const saveBlockedSlot = async (event) => {
        event.preventDefault();
        setIsSavingBlock(true);

        try {
            await apiPost('/api/v1/admin/blocked-slots', {
                date: blockForm.date,
                is_full_day: blockForm.is_full_day,
                starts_at_time: blockForm.is_full_day ? null : blockForm.starts_at_time,
                ends_at_time: blockForm.is_full_day ? null : blockForm.ends_at_time,
                reason: blockForm.reason,
            });
            toast.success('Bloqueo registrado.');
            setIsBlockDialogOpen(false);
            setBlockForm({
                date: todayKey(),
                is_full_day: true,
                starts_at_time: '13:00',
                ends_at_time: '14:00',
                reason: '',
            });
            await loadBlockedSlots();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsSavingBlock(false);
        }
    };

    const removeBlockedSlot = async (slotId) => {
        try {
            await apiDelete(`/api/v1/admin/blocked-slots/${slotId}`);
            toast.success('Bloqueo eliminado.');
            await loadBlockedSlots();
        } catch (error) {
            toast.error(error.message);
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
                        Define los días, franjas disponibles y feriados o descansos bloqueados.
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
                                            <Input
                                                type="time"
                                                aria-label={`Apertura ${weekdayNames[dayOfWeek]}`}
                                                className="h-9 w-[124px] tabular-nums"
                                                value={hour.opens_at ?? ''}
                                                onChange={(event) =>
                                                    updateDay(dayOfWeek, { opens_at: event.target.value })
                                                }
                                            />
                                            <span className="text-muted-foreground text-xs font-medium">a</span>
                                            <Input
                                                type="time"
                                                aria-label={`Cierre ${weekdayNames[dayOfWeek]}`}
                                                className="h-9 w-[124px] tabular-nums"
                                                value={hour.closes_at ?? ''}
                                                onChange={(event) =>
                                                    updateDay(dayOfWeek, { closes_at: event.target.value })
                                                }
                                            />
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
                                                    opens_at: isOpen ? (hour.opens_at || '10:00') : hour.opens_at,
                                                    closes_at: isOpen ? (hour.closes_at || '20:00') : hour.closes_at,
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

            <Card>
                <CardHeader className="flex flex-row items-start justify-between gap-4">
                    <div className="grid gap-1">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Ban className="text-primary size-4" />
                            Feriados y descansos bloqueados
                        </CardTitle>
                        <CardDescription>
                            Bloquea días completos (feriados, vacaciones) o franjas puntuales (almuerzos, mantenimiento).
                        </CardDescription>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setIsBlockDialogOpen(true)}>
                        <Plus className="size-4" />
                        Agregar bloqueo
                    </Button>
                </CardHeader>
                <CardContent className="grid gap-2.5">
                    {blockedSlots === null && <Skeleton className="h-14 w-full rounded-lg" />}
                    {blockedSlots !== null && blockedSlots.length === 0 && (
                        <p className="text-muted-foreground py-4 text-center text-sm">
                            No hay feriados ni bloqueos programados.
                        </p>
                    )}
                    {blockedSlots !== null &&
                        blockedSlots.map((slot) => (
                            <div
                                key={slot.id}
                                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="bg-destructive/15 text-destructive flex size-8 shrink-0 items-center justify-center rounded-md">
                                        <Ban className="size-4" />
                                    </span>
                                    <div className="grid gap-0.5">
                                        <span className="text-sm font-medium">{slot.reason}</span>
                                        <span className="text-muted-foreground text-xs capitalize">
                                            {formatBlockDate(slot.date)} ·{' '}
                                            {slot.is_full_day
                                                ? 'Todo el día'
                                                : `${slot.starts_at_time} – ${slot.ends_at_time}`}
                                        </span>
                                    </div>
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="text-muted-foreground hover:text-destructive size-8"
                                    aria-label="Eliminar bloqueo"
                                    onClick={() => removeBlockedSlot(slot.id)}
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </div>
                        ))}
                </CardContent>
            </Card>

            {hasUnsavedChanges && (
                <div className="bg-background/95 sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur">
                    <div className="flex items-center gap-2.5 text-sm">
                        <AlertCircle className="text-primary size-4 shrink-0" />
                        <span className="font-medium">Tienes cambios de horario sin guardar.</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={discardChanges} disabled={isSaving}>
                            <RotateCcw className="size-3.5" />
                            Descartar
                        </Button>
                        <Button type="button" size="sm" onClick={saveHours} disabled={isSaving}>
                            {isSaving ? <LoaderCircle className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
                            Guardar cambios
                        </Button>
                    </div>
                </div>
            )}

            <Dialog open={isBlockDialogOpen} onOpenChange={setIsBlockDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <form onSubmit={saveBlockedSlot} className="grid gap-4">
                        <DialogHeader>
                            <DialogTitle>Nuevo bloqueo de horario</DialogTitle>
                            <DialogDescription>
                                Los clientes no podrán reservar en la fecha o franja que bloquees.
                            </DialogDescription>
                        </DialogHeader>
                        <FormField id="block-reason" label="Motivo">
                            <Input
                                id="block-reason"
                                type="text"
                                required
                                placeholder="Ej. Feriado nacional, Almuerzo, Mantenimiento"
                                value={blockForm.reason}
                                onChange={(event) =>
                                    setBlockForm((previous) => ({ ...previous, reason: event.target.value }))
                                }
                            />
                        </FormField>
                        <FormField id="block-date" label="Fecha">
                            <Input
                                id="block-date"
                                type="date"
                                required
                                value={blockForm.date}
                                onChange={(event) =>
                                    setBlockForm((previous) => ({ ...previous, date: event.target.value }))
                                }
                            />
                        </FormField>
                        <div className="flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5">
                            <label htmlFor="block-full-day" className="cursor-pointer text-sm font-medium">
                                Bloquear todo el día
                            </label>
                            <Switch
                                id="block-full-day"
                                checked={blockForm.is_full_day}
                                onCheckedChange={(checked) =>
                                    setBlockForm((previous) => ({ ...previous, is_full_day: checked }))
                                }
                            />
                        </div>
                        {!blockForm.is_full_day && (
                            <div className="grid grid-cols-2 gap-3">
                                <FormField id="block-start" label="Desde">
                                    <Input
                                        id="block-start"
                                        type="time"
                                        required
                                        value={blockForm.starts_at_time}
                                        onChange={(event) =>
                                            setBlockForm((previous) => ({
                                                ...previous,
                                                starts_at_time: event.target.value,
                                            }))
                                        }
                                    />
                                </FormField>
                                <FormField id="block-end" label="Hasta">
                                    <Input
                                        id="block-end"
                                        type="time"
                                        required
                                        value={blockForm.ends_at_time}
                                        onChange={(event) =>
                                            setBlockForm((previous) => ({
                                                ...previous,
                                                ends_at_time: event.target.value,
                                            }))
                                        }
                                    />
                                </FormField>
                            </div>
                        )}
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsBlockDialogOpen(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={isSavingBlock}>
                                {isSavingBlock && <LoaderCircle className="animate-spin" />}
                                Guardar bloqueo
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
