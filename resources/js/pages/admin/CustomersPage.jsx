import { useCallback, useEffect, useState } from 'react';
import { Award, CalendarDays, Crown, Eye, LoaderCircle, Phone, Save, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { FormField } from '@/components/admin/FormField';
import { apiGet, apiPut } from '@/lib/api';
import { bookingStatusLabels, formatDateTime, formatMoney } from '@/lib/format';

const getInitials = (name) =>
    String(name ?? '')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('') || 'C';

export function CustomersPage() {
    const [customers, setCustomers] = useState(null);
    const [searchInput, setSearchInput] = useState('');
    const [debouncedQuery, setDebouncedQuery] = useState('');
    const [segment, setSegment] = useState('all');
    const [selectedDetail, setSelectedDetail] = useState(null);
    const [isLoadingDetail, setIsLoadingDetail] = useState(false);
    const [draft, setDraft] = useState({ name: '', phone: '', email: '', notes: '', is_vip: false });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const timeoutId = setTimeout(() => setDebouncedQuery(searchInput.trim()), 700);
        return () => clearTimeout(timeoutId);
    }, [searchInput]);

    const loadCustomers = useCallback(() => {
        const params = new URLSearchParams();

        if (debouncedQuery) {
            params.set('q', debouncedQuery);
        }

        if (segment !== 'all') {
            params.set('segment', segment);
        }

        const queryString = params.toString();

        return apiGet(`/api/v1/admin/customers${queryString ? `?${queryString}` : ''}`)
            .then((payload) => setCustomers(payload.data))
            .catch((error) => toast.error(error.message));
    }, [debouncedQuery, segment]);

    useEffect(() => {
        loadCustomers();
    }, [loadCustomers]);

    const openCustomerDetail = async (customerId) => {
        setIsLoadingDetail(true);

        try {
            const payload = await apiGet(`/api/v1/admin/customers/${customerId}`);
            setSelectedDetail({ customer: payload.data, bookings: payload.bookings ?? [] });
            setDraft({
                name: payload.data.name ?? '',
                phone: payload.data.phone ?? '',
                email: payload.data.email ?? '',
                notes: payload.data.notes ?? '',
                is_vip: Boolean(payload.data.is_vip),
            });
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsLoadingDetail(false);
        }
    };

    const saveCustomer = async (event) => {
        event.preventDefault();

        if (!selectedDetail) {
            return;
        }

        setIsSaving(true);

        try {
            await apiPut(`/api/v1/admin/customers/${selectedDetail.customer.id}`, {
                ...draft,
                email: draft.email || null,
                notes: draft.notes || null,
            });
            toast.success('Ficha del cliente actualizada.');
            setSelectedDetail(null);
            await loadCustomers();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="grid min-w-0 gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="grid gap-1">
                    <div className="flex items-center gap-2.5">
                        <h2 className="text-xl font-semibold tracking-tight">Clientes y fidelización</h2>
                        <Badge variant="secondary" className="tabular-nums">
                            {customers ? customers.length : 0}
                        </Badge>
                    </div>
                    <p className="text-muted-foreground text-sm">
                        Historial de visitas completadas, clientes frecuentes, estado VIP y notas internas.
                    </p>
                </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-sm">
                    <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                    <Input
                        type="search"
                        value={searchInput}
                        placeholder="Buscar por nombre, teléfono o correo..."
                        aria-label="Buscar cliente"
                        onChange={(event) => setSearchInput(event.target.value)}
                        className="h-9 pr-8 pl-9"
                    />
                    {searchInput && (
                        <button
                            type="button"
                            aria-label="Limpiar búsqueda"
                            onClick={() => {
                                setSearchInput('');
                                setDebouncedQuery('');
                            }}
                            className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0"
                        >
                            <X className="size-3.5" />
                        </button>
                    )}
                </div>

                <Tabs value={segment} onValueChange={setSegment} className="w-full sm:w-auto">
                    <TabsList className="grid w-full grid-cols-3 sm:inline-flex sm:w-auto">
                        <TabsTrigger value="all">Todos</TabsTrigger>
                        <TabsTrigger value="frequent">Frecuentes</TabsTrigger>
                        <TabsTrigger value="vip">VIP</TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            <Card className="min-w-0 overflow-hidden py-0">
                <CardContent className="p-0">
                    {customers === null ? (
                        <div className="grid gap-3 p-5">
                            {[0, 1, 2, 3].map((index) => (
                                <Skeleton key={index} className="h-14 w-full rounded-lg" />
                            ))}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-muted/40 hover:bg-muted/40">
                                        <TableHead className="pl-5 text-xs font-medium">Cliente</TableHead>
                                        <TableHead className="text-xs font-medium">Nivel</TableHead>
                                        <TableHead className="text-right text-xs font-medium">Visitas</TableHead>
                                        <TableHead className="text-right text-xs font-medium">Total gastado</TableHead>
                                        <TableHead className="text-xs font-medium">Última visita</TableHead>
                                        <TableHead className="pr-5 text-right text-xs font-medium">Acciones</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {customers.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-muted-foreground h-28 text-center">
                                                Aún no hay clientes registrados con estos filtros.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {customers.map((customer) => (
                                        <TableRow key={customer.id}>
                                            <TableCell className="py-3.5 pl-5">
                                                <div className="flex items-center gap-3">
                                                    <span className="bg-primary/15 text-primary flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                                                        {getInitials(customer.name)}
                                                    </span>
                                                    <div className="grid gap-0.5">
                                                        <span className="font-medium">{customer.name}</span>
                                                        <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
                                                            <Phone className="size-3" />
                                                            {customer.phone}
                                                        </span>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {customer.is_vip && (
                                                        <Badge className="gap-1">
                                                            <Crown className="size-3" />
                                                            VIP
                                                        </Badge>
                                                    )}
                                                    {customer.is_frequent && (
                                                        <Badge variant="secondary" className="gap-1">
                                                            <Award className="size-3" />
                                                            Frecuente
                                                        </Badge>
                                                    )}
                                                    {!customer.is_vip && !customer.is_frequent && (
                                                        <span className="text-muted-foreground text-xs">Regular</span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                <span className="font-medium">{customer.completed_visits}</span>
                                                <span className="text-muted-foreground text-xs">
                                                    {' '}
                                                    / {customer.total_bookings}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right font-medium tabular-nums">
                                                {formatMoney(customer.total_spent)}
                                            </TableCell>
                                            <TableCell className="text-muted-foreground text-xs capitalize">
                                                {customer.last_visit_at ? formatDateTime(customer.last_visit_at) : 'Sin completar'}
                                            </TableCell>
                                            <TableCell className="pr-5 text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8"
                                                    aria-label="Ver ficha del cliente"
                                                    disabled={isLoadingDetail}
                                                    onClick={() => openCustomerDetail(customer.id)}
                                                >
                                                    <Eye className="size-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Dialog open={selectedDetail !== null} onOpenChange={(isOpen) => !isOpen && setSelectedDetail(null)}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    {selectedDetail && (
                        <form onSubmit={saveCustomer} className="grid gap-5">
                            <DialogHeader>
                                <DialogTitle className="flex flex-wrap items-center gap-2">
                                    <span>{selectedDetail.customer.name}</span>
                                    {selectedDetail.customer.is_vip && (
                                        <Badge className="gap-1">
                                            <Crown className="size-3" />
                                            VIP
                                        </Badge>
                                    )}
                                    {selectedDetail.customer.is_frequent && (
                                        <Badge variant="secondary" className="gap-1">
                                            <Award className="size-3" />
                                            Frecuente ({selectedDetail.customer.completed_visits} visitas)
                                        </Badge>
                                    )}
                                </DialogTitle>
                                <DialogDescription>
                                    {selectedDetail.customer.completed_visits} visitas completadas · Total gastado:{' '}
                                    {formatMoney(selectedDetail.customer.total_spent)}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <FormField id="cust-name" label="Nombre">
                                    <Input
                                        id="cust-name"
                                        required
                                        value={draft.name}
                                        onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))}
                                    />
                                </FormField>
                                <FormField id="cust-phone" label="Teléfono">
                                    <Input
                                        id="cust-phone"
                                        required
                                        value={draft.phone}
                                        onChange={(event) => setDraft((prev) => ({ ...prev, phone: event.target.value }))}
                                    />
                                </FormField>
                                <FormField id="cust-email" label="Correo" className="sm:col-span-2">
                                    <Input
                                        id="cust-email"
                                        type="email"
                                        value={draft.email}
                                        onChange={(event) => setDraft((prev) => ({ ...prev, email: event.target.value }))}
                                    />
                                </FormField>
                                <div className="flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 sm:col-span-2">
                                    <div className="grid gap-0.5">
                                        <label htmlFor="cust-vip" className="cursor-pointer text-sm font-medium">
                                            Marcar como Cliente VIP
                                        </label>
                                        <span className="text-muted-foreground text-xs">
                                            Recibe automáticamente el descuento de fidelización aunque no haya llegado al mínimo de visitas.
                                        </span>
                                    </div>
                                    <Switch
                                        id="cust-vip"
                                        checked={draft.is_vip}
                                        onCheckedChange={(checked) => setDraft((prev) => ({ ...prev, is_vip: checked }))}
                                    />
                                </div>
                                <FormField id="cust-notes" label="Notas privadas (preferencias, alergias, estilo)" className="sm:col-span-2">
                                    <Textarea
                                        id="cust-notes"
                                        rows={2}
                                        value={draft.notes}
                                        onChange={(event) => setDraft((prev) => ({ ...prev, notes: event.target.value }))}
                                    />
                                </FormField>
                            </div>

                            <div className="grid gap-2">
                                <span className="inline-flex items-center gap-1.5 text-sm font-medium">
                                    <CalendarDays className="text-primary size-4" />
                                    Historial de citas ({selectedDetail.bookings.length})
                                </span>
                                <div className="max-h-52 overflow-y-auto rounded-lg border">
                                    {selectedDetail.bookings.length === 0 ? (
                                        <p className="text-muted-foreground px-3 py-6 text-center text-xs">
                                            Sin citas registradas.
                                        </p>
                                    ) : (
                                        <div className="divide-y">
                                            {selectedDetail.bookings.map((booking) => (
                                                <div
                                                    key={booking.id}
                                                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-xs"
                                                >
                                                    <div className="grid gap-0.5">
                                                        <span className="font-medium">{booking.service_name}</span>
                                                        <span className="text-muted-foreground capitalize">
                                                            {formatDateTime(booking.starts_at)}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        {(booking.discount_percent > 0 || booking.discount_amount > 0) && (
                                                            <Badge variant="outline">
                                                                {booking.discount_percent > 0
                                                                    ? `-${booking.discount_percent}%`
                                                                    : `-${formatMoney(booking.discount_amount)}`}
                                                            </Badge>
                                                        )}
                                                        <span className="font-semibold tabular-nums">
                                                            {formatMoney(booking.final_price ?? booking.service_price)}
                                                        </span>
                                                        <Badge variant={booking.status === 'completed' ? 'default' : 'secondary'}>
                                                            {bookingStatusLabels[booking.status]}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setSelectedDetail(null)}>
                                    Cerrar
                                </Button>
                                <Button type="submit" disabled={isSaving}>
                                    {isSaving ? <LoaderCircle className="animate-spin" /> : <Save />}
                                    Guardar ficha
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
