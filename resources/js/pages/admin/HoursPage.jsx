import { useEffect, useState } from 'react';
import { LoaderCircle, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { apiGet, apiPut } from '@/lib/api';
import { weekdayNames } from '@/lib/format';

const displayOrder = [1, 2, 3, 4, 5, 6, 0];

export function HoursPage() {
    const [hours, setHours] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        apiGet('/api/v1/admin/business-hours')
            .then((payload) => setHours(payload.data))
            .catch((error) => toast.error(error.message));
    }, []);

    const updateDay = (dayOfWeek, changes) =>
        setHours((previous) => previous.map((hour) => (hour.day_of_week === dayOfWeek ? { ...hour, ...changes } : hour)));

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

    return (
        <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div className="grid gap-1.5">
                    <CardTitle>Horarios de atención</CardTitle>
                    <CardDescription>Define cuándo se pueden reservar citas en la landing.</CardDescription>
                </div>
                <Button onClick={saveHours} disabled={isSaving || hours === null}>
                    {isSaving ? <LoaderCircle className="animate-spin" /> : <Save />}
                    Guardar
                </Button>
            </CardHeader>
            <CardContent className="grid gap-3">
                {hours === null &&
                    [0, 1, 2, 3, 4, 5, 6].map((index) => <Skeleton key={index} className="h-12 w-full" />)}
                {hours !== null &&
                    displayOrder.map((dayOfWeek) => {
                        const hour = hours.find((entry) => entry.day_of_week === dayOfWeek);

                        if (!hour) {
                            return null;
                        }

                        return (
                            <div
                                key={dayOfWeek}
                                className="flex flex-wrap items-center gap-4 border-b pb-3 last:border-0 last:pb-0"
                            >
                                <span className="w-28 text-sm font-medium">{weekdayNames[dayOfWeek]}</span>
                                <div className="flex items-center gap-2">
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
                                    <label htmlFor={`open-${dayOfWeek}`} className="text-muted-foreground w-14 text-xs">
                                        {hour.is_closed ? 'Cerrado' : 'Abierto'}
                                    </label>
                                </div>
                                {!hour.is_closed && (
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="time"
                                            aria-label={`Apertura ${weekdayNames[dayOfWeek]}`}
                                            className="w-[120px]"
                                            value={hour.opens_at ?? ''}
                                            onChange={(event) => updateDay(dayOfWeek, { opens_at: event.target.value })}
                                        />
                                        <span className="text-muted-foreground text-sm">a</span>
                                        <Input
                                            type="time"
                                            aria-label={`Cierre ${weekdayNames[dayOfWeek]}`}
                                            className="w-[120px]"
                                            value={hour.closes_at ?? ''}
                                            onChange={(event) => updateDay(dayOfWeek, { closes_at: event.target.value })}
                                        />
                                    </div>
                                )}
                            </div>
                        );
                    })}
            </CardContent>
        </Card>
    );
}
