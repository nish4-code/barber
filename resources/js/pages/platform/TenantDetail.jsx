import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink, LoaderCircle, Search, Users } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiGet } from '@/lib/api';
import { bookingStatusLabels, formatDateTime, formatMoney } from '@/lib/format';

const toDateKey = (date) => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${date.getFullYear()}-${month}-${day}`;
};

const rangeForDays = (days, forwardDays = 30) => {
    const start = new Date();
    const end = new Date();
    start.setDate(start.getDate() - (days - 1));
    end.setDate(end.getDate() + forwardDays);

    return { from: toDateKey(start), to: toDateKey(end) };
};

const formatVisit = (value) => {
    if (!value) {
        return '—';
    }

    return new Date(String(value).replace(' ', 'T')).toLocaleDateString('es-PE', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
};

const presets = [
    { label: '7 días', days: 7 },
    { label: '30 días', days: 30 },
    { label: '90 días', days: 90 },
];

function RangeControls({ range, setRange, activePreset, setActivePreset }) {
    const applyPreset = (days) => {
        setActivePreset(days);
        setRange(rangeForDays(days));
    };

    return (
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
            <div className="col-span-2 grid grid-cols-3 gap-1 rounded-lg border p-1 sm:flex sm:w-auto">
                {presets.map((preset) => (
                    <Button
                        key={preset.days}
                        type="button"
                        size="sm"
                        variant={activePreset === preset.days ? 'default' : 'ghost'}
                        className="h-7 px-3 text-xs"
                        onClick={() => applyPreset(preset.days)}
                    >
                        {preset.label}
                    </Button>
                ))}
            </div>
            <Input
                type="date"
                aria-label="Fecha desde"
                className="h-9 w-full sm:w-[142px]"
                value={range.from}
                onChange={(event) => {
                    const nextFrom = event.target.value;
                    setActivePreset(null);
                    setRange((previous) => ({
                        from: nextFrom,
                        to: previous.to && nextFrom > previous.to ? nextFrom : previous.to,
                    }));
                }}
            />
            <Input
                type="date"
                aria-label="Fecha hasta"
                className="h-9 w-full sm:w-[142px]"
                value={range.to}
                onChange={(event) => {
                    const nextTo = event.target.value;
                    setActivePreset(null);
                    setRange((previous) => ({
                        from: previous.from && nextTo < previous.from ? nextTo : previous.from,
                        to: nextTo,
                    }));
                }}
            />
        </div>
    );
}

function KpiCard({ label, value, detail }) {
    return (
        <Card>
            <CardHeader className="pb-2">
                <CardDescription>{label}</CardDescription>
                <CardTitle className="text-2xl tabular-nums">{value}</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground text-xs">{detail}</CardContent>
        </Card>
    );
}

export function TenantDetail({ tenant, onBack, onOpenUsers }) {
    const [range, setRange] = useState(() => rangeForDays(30));
    const [activePreset, setActivePreset] = useState(30);
    const [summary, setSummary] = useState(null);
    const [customers, setCustomers] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [bookingStatus, setBookingStatus] = useState('all');
    const [bookingSearch, setBookingSearch] = useState('');
    const [customerSearch, setCustomerSearch] = useState('');
    const [isLoadingSummary, setIsLoadingSummary] = useState(true);
    const [isLoadingBookings, setIsLoadingBookings] = useState(true);

    const loadSummary = useCallback(async () => {
        setIsLoadingSummary(true);

        try {
            const payload = await apiGet(
                `/api/v1/platform/tenants/${tenant.id}/report?from=${range.from}&to=${range.to}`
            );
            setSummary(payload.data.report);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsLoadingSummary(false);
        }
    }, [tenant.id, range.from, range.to]);

    const loadCustomers = useCallback(async () => {
        try {
            const query = customerSearch.trim() === '' ? '' : `?q=${encodeURIComponent(customerSearch.trim())}`;
            const payload = await apiGet(`/api/v1/platform/tenants/${tenant.id}/customers${query}`);
            setCustomers(payload.data);
        } catch (error) {
            toast.error(error.message);
        }
    }, [tenant.id, customerSearch]);

    const loadBookings = useCallback(async () => {
        setIsLoadingBookings(true);

        try {
            const params = new URLSearchParams({ per_page: '100' });

            if (bookingStatus !== 'all') {
                params.set('status', bookingStatus);
            }

            if (bookingSearch.trim() !== '') {
                params.set('q', bookingSearch.trim());
            }

            const payload = await apiGet(`/api/v1/platform/tenants/${tenant.id}/bookings?${params.toString()}`);
            setBookings(payload.data);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsLoadingBookings(false);
        }
    }, [tenant.id, bookingStatus, bookingSearch]);

    useEffect(() => {
        loadSummary();
    }, [loadSummary]);

    useEffect(() => {
        loadCustomers();
    }, [loadCustomers]);

    useEffect(() => {
        loadBookings();
    }, [loadBookings]);

    const baseHost = window.location.hostname.replace(/^admin\./, '');
    const landingUrl = `http://${tenant.slug}.${baseHost}`;

    return (
        <div className="grid gap-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex items-start gap-3">
                    <Button variant="outline" size="icon" onClick={onBack} aria-label="Volver">
                        <ArrowLeft className="size-4" />
                    </Button>
                    <div className="grid gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-xl font-semibold tracking-tight">{tenant.name}</h2>
                            <Badge variant={tenant.status === 'active' ? 'default' : 'destructive'}>
                                {tenant.status_label ?? tenant.status}
                            </Badge>
                        </div>
                        <p className="text-muted-foreground text-sm">
                            {tenant.slug}.{baseHost} · Plan {tenant.plan ?? '—'}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={onOpenUsers}>
                        <Users className="size-4" />
                        Equipo
                    </Button>
                    <Button asChild variant="outline" size="sm">
                        <a href={landingUrl} target="_blank" rel="noreferrer">
                            <ExternalLink className="size-4" />
                            Ver landing
                        </a>
                    </Button>
                </div>
            </div>

            <Tabs defaultValue="resumen" className="grid gap-6">
                <TabsList className="w-full justify-start overflow-x-auto">
                    <TabsTrigger value="resumen">Resumen</TabsTrigger>
                    <TabsTrigger value="clientes">Clientes</TabsTrigger>
                    <TabsTrigger value="reservas">Reservas</TabsTrigger>
                </TabsList>

                <TabsContent value="resumen" className="grid gap-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="grid gap-1">
                            <h3 className="text-lg font-semibold tracking-tight">Rendimiento del negocio</h3>
                            <p className="text-muted-foreground text-sm">
                                {summary ? `${summary.period.from} a ${summary.period.to}` : 'Cargando periodo…'}
                            </p>
                        </div>
                        <RangeControls
                            range={range}
                            setRange={setRange}
                            activePreset={activePreset}
                            setActivePreset={setActivePreset}
                        />
                    </div>

                    {isLoadingSummary || summary === null ? (
                        <div className="flex justify-center py-10">
                            <LoaderCircle className="text-primary size-6 animate-spin" />
                        </div>
                    ) : (
                        <>
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                <KpiCard
                                    label="Ingresos confirmados"
                                    value={formatMoney(summary.kpis.revenue.value)}
                                    detail="Confirmadas y completadas"
                                />
                                <KpiCard
                                    label="Citas activas"
                                    value={summary.kpis.bookings.value}
                                    detail={`${summary.today_count} hoy · ${summary.pending_count} pendientes`}
                                />
                                <KpiCard
                                    label="Promedio por cita"
                                    value={formatMoney(summary.kpis.average_ticket.value)}
                                    detail={`${summary.kpis.customers.value} clientes únicos`}
                                />
                                <KpiCard
                                    label="Cancelaciones"
                                    value={`${summary.kpis.cancellation_rate.value}%`}
                                    detail={`${summary.upcoming_count} próximas citas`}
                                />
                            </div>

                            <div className="grid min-w-0 gap-4 lg:grid-cols-2">
                                <Card className="min-w-0">
                                    <CardHeader>
                                        <CardTitle className="text-base">Servicios con más demanda</CardTitle>
                                        <CardDescription>Top de servicios en el periodo.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Servicio</TableHead>
                                                    <TableHead className="text-right">Citas</TableHead>
                                                    <TableHead className="text-right">Ingresos</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {summary.top_services.length === 0 && (
                                                    <TableRow>
                                                        <TableCell colSpan={3} className="text-muted-foreground py-6 text-center">
                                                            Sin datos en este periodo.
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                                {summary.top_services.map((service) => (
                                                    <TableRow key={service.name}>
                                                        <TableCell className="font-medium">{service.name}</TableCell>
                                                        <TableCell className="text-right tabular-nums">
                                                            {service.bookings}
                                                        </TableCell>
                                                        <TableCell className="text-right tabular-nums">
                                                            {formatMoney(service.revenue)}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </CardContent>
                                </Card>

                                <Card className="min-w-0">
                                    <CardHeader>
                                        <CardTitle className="text-base">Últimas citas</CardTitle>
                                        <CardDescription>Movimiento reciente del negocio.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Fecha</TableHead>
                                                    <TableHead>Cliente</TableHead>
                                                    <TableHead>Servicio</TableHead>
                                                    <TableHead className="text-right">Monto</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {summary.bookings_detail.length === 0 && (
                                                    <TableRow>
                                                        <TableCell colSpan={4} className="text-muted-foreground py-6 text-center">
                                                            Sin citas en este periodo.
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                                {summary.bookings_detail.slice(0, 8).map((booking) => (
                                                    <TableRow key={booking.id}>
                                                        <TableCell className="text-xs capitalize">
                                                            {formatDateTime(booking.starts_at)}
                                                        </TableCell>
                                                        <TableCell className="font-medium">{booking.customer_name}</TableCell>
                                                        <TableCell className="text-xs">{booking.service_name}</TableCell>
                                                        <TableCell className="text-right tabular-nums">
                                                            {formatMoney(booking.price)}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </CardContent>
                                </Card>
                            </div>
                        </>
                    )}
                </TabsContent>

                <TabsContent value="clientes" className="grid gap-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="grid gap-1">
                            <h3 className="text-lg font-semibold tracking-tight">Clientes del negocio</h3>
                            <p className="text-muted-foreground text-sm">
                                {customers.length} clientes registrados.
                            </p>
                        </div>
                        <div className="relative w-full sm:w-72">
                            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                            <Input
                                className="pl-9"
                                placeholder="Buscar por nombre, teléfono o correo"
                                value={customerSearch}
                                onChange={(event) => setCustomerSearch(event.target.value)}
                            />
                        </div>
                    </div>

                    <Card>
                        <CardContent className="pt-6">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Cliente</TableHead>
                                        <TableHead className="text-right">Visitas</TableHead>
                                        <TableHead className="text-right">Reservas</TableHead>
                                        <TableHead className="text-right">Gastado</TableHead>
                                        <TableHead>Última visita</TableHead>
                                        <TableHead>Segmento</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {customers.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-muted-foreground py-8 text-center">
                                                Sin clientes para mostrar.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {customers.map((customer) => (
                                        <TableRow key={customer.id}>
                                            <TableCell>
                                                <div className="grid gap-0.5">
                                                    <span className="font-medium">{customer.name}</span>
                                                    <span className="text-muted-foreground text-xs">
                                                        {customer.phone}
                                                        {customer.email ? ` · ${customer.email}` : ''}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {customer.completed_visits}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {customer.total_bookings}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {formatMoney(customer.total_spent)}
                                            </TableCell>
                                            <TableCell className="text-xs">{formatVisit(customer.last_visit_at)}</TableCell>
                                            <TableCell>
                                                <div className="flex gap-1">
                                                    {customer.is_vip && <Badge>VIP</Badge>}
                                                    {customer.is_frequent && <Badge variant="secondary">Frecuente</Badge>}
                                                    {!customer.is_vip && !customer.is_frequent && (
                                                        <Badge variant="outline">Nuevo</Badge>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="reservas" className="grid gap-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="grid gap-1">
                            <h3 className="text-lg font-semibold tracking-tight">Reservas del negocio</h3>
                            <p className="text-muted-foreground text-sm">{bookings.length} reservas registradas.</p>
                        </div>
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                            <div className="relative w-full sm:w-64">
                                <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                <Input
                                    className="h-9 pl-9"
                                    placeholder="Buscar cliente, teléfono o código"
                                    value={bookingSearch}
                                    onChange={(event) => setBookingSearch(event.target.value)}
                                />
                            </div>
                            <Select value={bookingStatus} onValueChange={setBookingStatus}>
                                <SelectTrigger className="h-9 w-full sm:w-44">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todos los estados</SelectItem>
                                    <SelectItem value="pending">Pendiente</SelectItem>
                                    <SelectItem value="confirmed">Confirmada</SelectItem>
                                    <SelectItem value="completed">Completada</SelectItem>
                                    <SelectItem value="cancelled">Cancelada</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <Card className="min-w-0">
                        <CardContent className="overflow-x-auto pt-6">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Código</TableHead>
                                        <TableHead>Fecha</TableHead>
                                        <TableHead>Cliente</TableHead>
                                        <TableHead>Servicio</TableHead>
                                        <TableHead>Estado</TableHead>
                                        <TableHead className="text-right">Monto</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {isLoadingBookings && (
                                        <TableRow>
                                            <TableCell colSpan={6} className="py-8 text-center">
                                                <LoaderCircle className="text-primary mx-auto size-5 animate-spin" />
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {!isLoadingBookings && bookings.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-muted-foreground py-8 text-center">
                                                Sin reservas para mostrar.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {!isLoadingBookings &&
                                        bookings.map((booking) => (
                                            <TableRow key={booking.id}>
                                                <TableCell className="font-mono text-xs font-medium">
                                                    #{booking.reference_code ?? String(booking.id).slice(-6).toUpperCase()}
                                                </TableCell>
                                                <TableCell className="text-xs capitalize">
                                                    {formatDateTime(booking.starts_at)}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="grid gap-0.5">
                                                        <span className="font-medium">{booking.customer_name}</span>
                                                        <span className="text-muted-foreground text-xs">
                                                            {booking.customer_phone}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-xs">{booking.service_name}</TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={
                                                            booking.status === 'confirmed'
                                                                ? 'default'
                                                                : booking.status === 'cancelled'
                                                                  ? 'destructive'
                                                                  : 'secondary'
                                                        }
                                                    >
                                                        {bookingStatusLabels[booking.status]}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right tabular-nums">
                                                    {formatMoney(booking.final_price)}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
