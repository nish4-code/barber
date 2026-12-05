import { useEffect, useState } from 'react';
import { LoaderCircle, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { FormField } from '@/components/admin/FormField';
import { apiPost } from '@/lib/api';
import { formatMoney } from '@/lib/format';

const todayKey = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${now.getFullYear()}-${month}-${day}`;
};

const currentTimeHHMM = () => {
    const now = new Date();

    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

const roundedCurrentTime = () => {
    const now = new Date();
    const minutes = now.getMinutes() < 30 ? '30' : '00';
    const hour = now.getMinutes() < 30 ? now.getHours() : Math.min(23, now.getHours() + 1);

    return `${String(hour).padStart(2, '0')}:${minutes}`;
};

export function NewBookingDialog({
    open,
    onOpenChange,
    services,
    initialDate = '',
    initialTime = '',
    onCreated,
}) {
    const [form, setForm] = useState({
        service_id: '',
        date: todayKey(),
        time: roundedCurrentTime(),
        customer_name: '',
        customer_phone: '',
        customer_email: '',
        status: 'confirmed',
        notes: '',
        discount_type: 'percent',
        discount_value: '',
        discount_reason: '',
    });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (open) {
            const today = todayKey();
            const safeDate = initialDate && initialDate >= today ? initialDate : today;
            const minTime = currentTimeHHMM();
            const defaultTime =
                initialTime && (safeDate > today || initialTime >= minTime)
                    ? initialTime
                    : roundedCurrentTime();

            setForm({
                service_id: services[0] ? String(services[0].id) : '',
                date: safeDate,
                time: defaultTime,
                customer_name: '',
                customer_phone: '',
                customer_email: '',
                status: 'confirmed',
                notes: '',
                discount_type: 'percent',
                discount_value: '',
                discount_reason: '',
            });
        }
    }, [open, initialDate, initialTime, services]);

    const updateField = (field) => (value) =>
        setForm((previous) => ({ ...previous, [field]: value }));

    const handleSubmit = async (event) => {
        event.preventDefault();

        const today = todayKey();

        if (!form.date || form.date < today) {
            toast.error('No puedes registrar una cita en una fecha pasada.');
            return;
        }

        if (form.date === today && form.time < currentTimeHHMM()) {
            toast.error('No puedes registrar una cita en una hora que ya pasó.');
            return;
        }

        setIsSaving(true);

        try {
            await apiPost('/api/v1/admin/bookings', {
                service_id: Number(form.service_id),
                date: form.date,
                time: form.time,
                customer_name: form.customer_name,
                customer_phone: form.customer_phone,
                customer_email: form.customer_email || null,
                status: form.status,
                notes: form.notes || null,
                discount_percent:
                    form.discount_value === ''
                        ? null
                        : form.discount_type === 'percent'
                          ? Number(form.discount_value)
                          : 0,
                discount_amount:
                    form.discount_value === ''
                        ? null
                        : form.discount_type === 'amount'
                          ? Number(form.discount_value)
                          : null,
                discount_reason: form.discount_reason || null,
            });
            toast.success('Cita registrada correctamente.');
            onOpenChange(false);
            onCreated?.();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <form onSubmit={handleSubmit} className="grid gap-5">
                    <DialogHeader>
                        <DialogTitle>Nueva reserva manual</DialogTitle>
                        <DialogDescription>
                            Registra una cita presencial (walk-in) o telefónica directamente en la agenda.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField id="manual-service" label="Servicio">
                            <Select value={form.service_id} onValueChange={updateField('service_id')}>
                                <SelectTrigger id="manual-service" className="w-full">
                                    <SelectValue placeholder="Elige un servicio" />
                                </SelectTrigger>
                                <SelectContent>
                                    {services.map((service) => (
                                        <SelectItem key={service.id} value={String(service.id)}>
                                            {service.name} ({formatMoney(service.price, service.currency_symbol)})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </FormField>

                        <FormField id="manual-status" label="Estado inicial">
                            <Select value={form.status} onValueChange={updateField('status')}>
                                <SelectTrigger id="manual-status" className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="confirmed">Confirmada</SelectItem>
                                    <SelectItem value="pending">Pendiente</SelectItem>
                                    <SelectItem value="completed">Completada</SelectItem>
                                </SelectContent>
                            </Select>
                        </FormField>

                        <FormField id="manual-date" label="Fecha">
                            <Input
                                id="manual-date"
                                type="date"
                                required
                                min={todayKey()}
                                value={form.date}
                                onChange={(event) => updateField('date')(event.target.value)}
                            />
                        </FormField>

                        <FormField id="manual-time" label="Hora">
                            <Input
                                id="manual-time"
                                type="time"
                                required
                                min={form.date === todayKey() ? currentTimeHHMM() : undefined}
                                value={form.time}
                                onChange={(event) => updateField('time')(event.target.value)}
                            />
                        </FormField>

                        <FormField id="manual-name" label="Nombre del cliente">
                            <Input
                                id="manual-name"
                                type="text"
                                required
                                placeholder="Ej. Carlos Mendoza"
                                value={form.customer_name}
                                onChange={(event) => updateField('customer_name')(event.target.value)}
                            />
                        </FormField>

                        <FormField id="manual-phone" label="Teléfono">
                            <Input
                                id="manual-phone"
                                type="tel"
                                required
                                placeholder="Ej. 987 654 321"
                                value={form.customer_phone}
                                onChange={(event) => updateField('customer_phone')(event.target.value)}
                            />
                        </FormField>

                        <FormField id="manual-email" label="Correo (opcional)" className="sm:col-span-2">
                            <Input
                                id="manual-email"
                                type="email"
                                placeholder="cliente@correo.com"
                                value={form.customer_email}
                                onChange={(event) => updateField('customer_email')(event.target.value)}
                            />
                        </FormField>

                        <FormField
                            id="manual-discount"
                            label="Descuento (opcional)"
                            hint="Déjalo vacío para aplicar automáticamente si es frecuente o VIP."
                        >
                            <div className="flex gap-2">
                                <Select
                                    value={form.discount_type}
                                    onValueChange={updateField('discount_type')}
                                >
                                    <SelectTrigger className="w-24 shrink-0" aria-label="Tipo de descuento">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="percent">%</SelectItem>
                                        <SelectItem value="amount">S/</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Input
                                    id="manual-discount"
                                    type="number"
                                    min={0}
                                    max={form.discount_type === 'percent' ? 100 : undefined}
                                    step={form.discount_type === 'amount' ? '0.50' : '1'}
                                    placeholder={form.discount_type === 'percent' ? 'Ej. 10' : 'Ej. 10.00'}
                                    value={form.discount_value}
                                    onChange={(event) => updateField('discount_value')(event.target.value)}
                                />
                            </div>
                        </FormField>

                        <FormField id="manual-discount-reason" label="Motivo del descuento">
                            <Input
                                id="manual-discount-reason"
                                type="text"
                                placeholder="Ej. Cliente frecuente, cumpleaños..."
                                value={form.discount_reason}
                                onChange={(event) => updateField('discount_reason')(event.target.value)}
                            />
                        </FormField>

                        <FormField id="manual-notes" label="Observaciones (opcional)" className="sm:col-span-2">
                            <Textarea
                                id="manual-notes"
                                rows={2}
                                placeholder="Degradado medio, cliente walk-in..."
                                value={form.notes}
                                onChange={(event) => updateField('notes')(event.target.value)}
                            />
                        </FormField>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={isSaving || !form.service_id}>
                            {isSaving ? <LoaderCircle className="animate-spin" /> : <Plus />}
                            Registrar cita
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
