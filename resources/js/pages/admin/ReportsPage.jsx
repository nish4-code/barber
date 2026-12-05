import { useEffect, useState } from 'react';
import {
    Award,
    CalendarDays,
    Clock,
    FileDown,
    Sparkles,
    TrendingDown,
    TrendingUp,
    Users,
    Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { apiGet } from '@/lib/api';
import { bookingStatusLabels, formatDateTime, formatMoney, weekdayNames } from '@/lib/format';

const toDateKey = (date) => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${date.getFullYear()}-${month}-${day}`;
};

const rangeForDays = (days) => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - (days - 1));

    return { from: toDateKey(start), to: toDateKey(end) };
};

const formatReadableDate = (dateKey) =>
    new Date(`${dateKey}T00:00:00`).toLocaleDateString('es-PE', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });

const presets = [
    { label: '7 días', days: 7 },
    { label: '30 días', days: 30 },
    { label: '90 días', days: 90 },
];

function SummaryKpi({ icon: Icon, label, value, detail, changePercent, lowerIsBetter = false }) {
    const hasDelta = changePercent !== null && changePercent !== undefined;
    const isPositive = hasDelta ? (lowerIsBetter ? changePercent <= 0 : changePercent >= 0) : true;
    const TrendIcon = changePercent >= 0 ? TrendingUp : TrendingDown;

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                <CardDescription>{label}</CardDescription>
                <span className="bg-primary/15 text-primary flex size-8 items-center justify-center rounded-md">
                    <Icon className="size-4" />
                </span>
            </CardHeader>
            <CardContent className="grid gap-1">
                <span className="text-2xl font-semibold tracking-tight tabular-nums">{value}</span>
                {hasDelta ? (
                    <span
                        className={`inline-flex items-center gap-1 text-xs font-medium ${
                            isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                        }`}
                    >
                        <TrendIcon className="size-3" />
                        {changePercent > 0 ? '+' : ''}
                        {changePercent}% frente al periodo anterior
                    </span>
                ) : (
                    <span className="text-muted-foreground text-xs">{detail}</span>
                )}
            </CardContent>
        </Card>
    );
}

export function ReportsPage() {
    const [range, setRange] = useState(() => rangeForDays(30));
    const [activePreset, setActivePreset] = useState(30);
    const [report, setReport] = useState(null);

    useEffect(() => {
        setReport(null);
        apiGet(`/api/v1/admin/reports/summary?from=${range.from}&to=${range.to}`)
            .then((payload) => setReport(payload.data))
            .catch((error) => toast.error(error.message));
    }, [range.from, range.to]);

    const applyPreset = (days) => {
        setActivePreset(days);
        setRange(rangeForDays(days));
    };

    const pdfUrl = `/api/v1/admin/reports/pdf?from=${range.from}&to=${range.to}`;

    if (report === null) {
        return (
            <div className="grid gap-5">
                <Skeleton className="h-16 w-full rounded-xl" />
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[0, 1, 2, 3].map((index) => (
                        <Skeleton key={index} className="h-28 w-full rounded-xl" />
                    ))}
                </div>
                <Skeleton className="h-44 w-full rounded-xl" />
                <Skeleton className="h-72 w-full rounded-xl" />
            </div>
        );
    }

    const totalServiceBookings = Math.max(
        1,
        report.top_services.reduce((sum, item) => sum + item.bookings, 0)
    );
    const maxWeekdayBookings = Math.max(1, ...report.by_weekday.map((item) => item.bookings));
    const highlights = report.highlights;

    return (
        <div className="grid min-w-0 gap-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="grid gap-1">
                    <h2 className="text-xl font-semibold tracking-tight">Reportes del negocio</h2>
                    <p className="text-muted-foreground text-sm">
                        Del {formatReadableDate(report.period.from)} al {formatReadableDate(report.period.to)} (
                        {report.period.days} días)
                    </p>
                </div>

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
                            setActivePreset(null);
                            setRange((previous) => ({ ...previous, from: event.target.value }));
                        }}
                    />
                    <Input
                        type="date"
                        aria-label="Fecha hasta"
                        className="h-9 w-full sm:w-[142px]"
                        value={range.to}
                        onChange={(event) => {
                            setActivePreset(null);
                            setRange((previous) => ({ ...previous, to: event.target.value }));
                        }}
                    />
                    <Button asChild className="col-span-2 w-full sm:w-auto">
                        <a href={pdfUrl}>
                            <FileDown className="size-4" />
                            Descargar PDF
                        </a>
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryKpi
                    icon={Wallet}
                    label="Ingresos confirmados"
                    value={formatMoney(report.kpis.revenue.value)}
                    changePercent={report.kpis.revenue.change_percent}
                    detail="Solo citas confirmadas y completadas"
                />
                <SummaryKpi
                    icon={CalendarDays}
                    label="Citas activas"
                    value={report.kpis.bookings.value}
                    changePercent={report.kpis.bookings.change_percent}
                    detail="Sin contar cancelaciones"
                />
                <SummaryKpi
                    icon={Users}
                    label="Promedio por cita"
                    value={formatMoney(report.kpis.average_ticket.value)}
                    detail={`${report.kpis.customers.value} clientes únicos`}
                />
                <SummaryKpi
                    icon={Clock}
                    label="Tasa de cancelación"
                    value={`${report.kpis.cancellation_rate.value}%`}
                    changePercent={report.kpis.cancellation_rate.change_percent}
                    lowerIsBetter
                    detail="Sobre el total del periodo"
                />
            </div>

            <Card className="border-primary/25 bg-primary/5">
                <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                        <Sparkles className="text-primary size-4" />
                        <CardTitle className="text-base">Lo más importante de este periodo</CardTitle>
                    </div>
                    <CardDescription>Resumen directo para tomar decisiones sin leer tablas complejas.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-2.5 text-sm">
                    {highlights.top_service_name ? (
                        <p>
                            Tu servicio estrella fue <strong>{highlights.top_service_name}</strong> con{' '}
                            <strong>{highlights.top_service_bookings} citas</strong> y{' '}
                            <strong>{formatMoney(highlights.top_service_revenue)}</strong> en ingresos.
                        </p>
                    ) : (
                        <p className="text-muted-foreground">Aún no hay servicios registrados en este rango de fechas.</p>
                    )}
                    {highlights.busiest_day && (
                        <p>
                            El día con más movimiento fue <strong>{highlights.busiest_day}</strong> (
                            {highlights.busiest_day_bookings} citas)
                            {highlights.busiest_hour ? (
                                <>
                                    {' '}
                                    y la hora de mayor demanda fue las <strong>{highlights.busiest_hour}</strong>.
                                </>
                            ) : (
                                '.'
                            )}
                        </p>
                    )}
                    <p>
                        Atendiste a <strong>{report.kpis.customers.value} clientes</strong> con un ingreso promedio de{' '}
                        <strong>{formatMoney(report.kpis.average_ticket.value)}</strong> por cita.
                    </p>
                </CardContent>
            </Card>

            <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Award className="text-primary size-4" />
                            Rendimiento por servicio
                        </CardTitle>
                        <CardDescription>Qué servicios generan más citas e ingresos.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        {report.top_services.length === 0 && (
                            <p className="text-muted-foreground text-sm">Sin datos en este periodo.</p>
                        )}
                        {report.top_services.map((service) => {
                            const share = Math.round((service.bookings / totalServiceBookings) * 100);

                            return (
                                <div key={service.name} className="grid gap-1.5">
                                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-sm">
                                        <span className="font-medium">{service.name}</span>
                                        <span className="text-muted-foreground text-xs tabular-nums">
                                            {service.bookings} citas ({share}%) ·{' '}
                                            <strong className="text-foreground">{formatMoney(service.revenue)}</strong>
                                        </span>
                                    </div>
                                    <Progress value={share} />
                                </div>
                            );
                        })}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Movimiento por día de la semana</CardTitle>
                        <CardDescription>Identifica tus días más fuertes y los más tranquilos.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-3">
                        {report.by_weekday.map((item) => (
                            <div key={item.day_of_week} className="grid grid-cols-[76px_1fr_52px] items-center gap-2 text-sm sm:grid-cols-[90px_1fr_54px] sm:gap-3">
                                <span className="font-medium">{weekdayNames[item.day_of_week]}</span>
                                <Progress value={(item.bookings / maxWeekdayBookings) * 100} />
                                <span className="text-muted-foreground text-right text-xs tabular-nums">
                                    {item.bookings} citas
                                </span>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>

            <div className="grid min-w-0 gap-4 lg:grid-cols-[0.9fr_1.4fr]">
                <Card className="min-w-0">
                    <CardHeader>
                        <CardTitle className="text-base">Clientes más frecuentes</CardTitle>
                        <CardDescription>Tus mejores clientes en el periodo.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Cliente</TableHead>
                                    <TableHead className="text-right">Visitas</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {report.top_customers.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-muted-foreground h-16 text-center">
                                            Sin clientes en este periodo.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {report.top_customers.map((customer) => (
                                    <TableRow key={customer.phone}>
                                        <TableCell>
                                            <div className="grid gap-0.5">
                                                <span className="font-medium">{customer.name}</span>
                                                <span className="text-muted-foreground text-xs">{customer.phone}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums">{customer.visits}</TableCell>
                                        <TableCell className="text-right font-medium tabular-nums">
                                            {formatMoney(customer.spent)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>

                <Card className="min-w-0">
                    <CardHeader>
                        <CardTitle className="text-base">Últimas citas del periodo</CardTitle>
                        <CardDescription>Vista resumida de las citas registradas.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="max-h-80 overflow-x-auto overflow-y-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Fecha</TableHead>
                                        <TableHead>Cliente</TableHead>
                                        <TableHead>Servicio</TableHead>
                                        <TableHead>Estado</TableHead>
                                        <TableHead className="text-right">Monto</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {report.bookings_detail.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-muted-foreground h-16 text-center">
                                                Sin citas en este periodo.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {report.bookings_detail.slice(0, 20).map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell className="text-xs capitalize">
                                                {formatDateTime(item.starts_at)}
                                            </TableCell>
                                            <TableCell className="font-medium">{item.customer_name}</TableCell>
                                            <TableCell className="text-xs">{item.service_name}</TableCell>
                                            <TableCell>
                                                <Badge variant={item.status === 'confirmed' ? 'default' : 'secondary'}>
                                                    {bookingStatusLabels[item.status]}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right text-xs font-medium tabular-nums">
                                                {formatMoney(item.price)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
