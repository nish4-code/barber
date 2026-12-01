import { useEffect, useMemo, useState } from 'react';
import {
    CalendarCheck,
    CalendarClock,
    Clock,
    FileDown,
    Minus,
    TrendingDown,
    TrendingUp,
} from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from 'recharts';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiGet } from '@/lib/api';
import { bookingStatusLabels, formatDateTime, formatMoney, weekdayNames } from '@/lib/format';

const periodOptions = [
    { value: '7', label: 'Últimos 7 días' },
    { value: '30', label: 'Últimos 30 días' },
    { value: '90', label: 'Últimos 90 días' },
];

const statusColors = {
    pending: '#e0a43a',
    confirmed: '#d26a3d',
    completed: '#6aa374',
    cancelled: '#c0504a',
};

const seriesConfig = {
    revenue: { label: 'Ingresos', color: '#d26a3d' },
    bookings: { label: 'Reservas', color: '#d26a3d' },
};

const countConfig = { bookings: { label: 'Reservas', color: '#d26a3d' } };

const formatShortDate = (dateKey) =>
    new Date(`${dateKey}T00:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });

function DeltaBadge({ changePercent, lowerIsBetter = false }) {
    if (changePercent === null) {
        return (
            <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
                <Minus className="size-3" />
                Sin datos previos
            </span>
        );
    }

    const isPositive = lowerIsBetter ? changePercent <= 0 : changePercent >= 0;
    const Icon = changePercent === 0 ? Minus : changePercent > 0 ? TrendingUp : TrendingDown;

    return (
        <span className={`inline-flex items-center gap-1 text-xs font-medium ${isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
            <Icon className="size-3" />
            {changePercent > 0 ? '+' : ''}
            {changePercent}% vs periodo anterior
        </span>
    );
}

function KpiCard({ label, value, kpi, lowerIsBetter }) {
    return (
        <Card>
            <CardHeader className="pb-2">
                <CardDescription>{label}</CardDescription>
                <CardTitle className="text-2xl tracking-tight tabular-nums md:text-3xl">{value}</CardTitle>
            </CardHeader>
            <CardContent>
                <DeltaBadge changePercent={kpi.change_percent} lowerIsBetter={lowerIsBetter} />
            </CardContent>
        </Card>
    );
}

function QuickStat({ icon: Icon, label, value }) {
    return (
        <div className="flex items-center gap-3 rounded-lg border px-4 py-3">
            <span className="bg-primary/15 text-primary flex size-9 items-center justify-center rounded-md">
                <Icon className="size-4" />
            </span>
            <div className="grid">
                <span className="text-muted-foreground text-xs">{label}</span>
                <span className="text-lg font-semibold tabular-nums">{value}</span>
            </div>
        </div>
    );
}

function DashboardSkeleton() {
    return (
        <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {[0, 1, 2, 3, 4].map((index) => (
                    <Skeleton key={index} className="h-32 w-full" />
                ))}
            </div>
            <Skeleton className="h-80 w-full" />
            <div className="grid gap-4 lg:grid-cols-2">
                <Skeleton className="h-72 w-full" />
                <Skeleton className="h-72 w-full" />
            </div>
        </div>
    );
}

export function DashboardPage() {
    const [days, setDays] = useState('30');
    const [report, setReport] = useState(null);
    const [metric, setMetric] = useState('revenue');

    useEffect(() => {
        setReport(null);
        apiGet(`/api/v1/admin/dashboard?days=${days}`)
            .then((payload) => setReport(payload.data))
            .catch((error) => toast.error(error.message));
    }, [days]);

    const statusData = useMemo(
        () =>
            report
                ? report.status_breakdown.map((item) => ({
                      ...item,
                      label: bookingStatusLabels[item.status],
                      fill: statusColors[item.status],
                  }))
                : [],
        [report]
    );

    const statusConfig = useMemo(
        () =>
            Object.fromEntries(
                Object.keys(bookingStatusLabels).map((status) => [
                    bookingStatusLabels[status],
                    { label: bookingStatusLabels[status], color: statusColors[status] },
                ])
            ),
        []
    );

    const weekdayData = useMemo(
        () => (report ? report.by_weekday.map((item) => ({ ...item, label: weekdayNames[item.day_of_week].slice(0, 3) })) : []),
        [report]
    );

    if (report === null) {
        return <DashboardSkeleton />;
    }

    const totalStatus = statusData.reduce((sum, item) => sum + item.count, 0);
    const maxServiceBookings = Math.max(1, ...report.top_services.map((service) => service.bookings));
    const pdfReportUrl = `/api/v1/admin/reports/pdf?from=${report.period.from}&to=${report.period.to}`;

    return (
        <div className="grid gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-semibold tracking-tight">Resumen del negocio</h2>
                    <p className="text-muted-foreground text-sm">
                        {formatShortDate(report.period.from)} - {formatShortDate(report.period.to)}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Select value={days} onValueChange={setDays}>
                        <SelectTrigger className="w-[170px]" aria-label="Periodo">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {periodOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button variant="outline" asChild>
                        <a href={pdfReportUrl}>
                            <FileDown />
                            Descargar PDF
                        </a>
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                <KpiCard label="Ingresos" value={formatMoney(report.kpis.revenue.value)} kpi={report.kpis.revenue} />
                <KpiCard label="Reservas" value={report.kpis.bookings.value} kpi={report.kpis.bookings} />
                <KpiCard
                    label="Ticket promedio"
                    value={formatMoney(report.kpis.average_ticket.value)}
                    kpi={report.kpis.average_ticket}
                />
                <KpiCard label="Clientes únicos" value={report.kpis.customers.value} kpi={report.kpis.customers} />
                <KpiCard
                    label="Tasa de cancelación"
                    value={`${report.kpis.cancellation_rate.value}%`}
                    kpi={report.kpis.cancellation_rate}
                    lowerIsBetter
                />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
                <QuickStat icon={CalendarCheck} label="Reservas de hoy" value={report.today_count} />
                <QuickStat icon={Clock} label="Pendientes de confirmar" value={report.pending_count} />
                <QuickStat icon={CalendarClock} label="Próximas reservas" value={report.upcoming_count} />
            </div>

            <Card>
                <CardHeader className="flex flex-row items-start justify-between gap-4">
                    <div className="grid gap-1.5">
                        <CardTitle>Evolución</CardTitle>
                        <CardDescription>Ingresos confirmados y reservas por día.</CardDescription>
                    </div>
                    <Tabs value={metric} onValueChange={setMetric}>
                        <TabsList>
                            <TabsTrigger value="revenue">Ingresos</TabsTrigger>
                            <TabsTrigger value="bookings">Reservas</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </CardHeader>
                <CardContent>
                    <ChartContainer config={seriesConfig} className="aspect-auto h-[300px] w-full">
                        <AreaChart data={report.series} margin={{ left: 4, right: 12, top: 8 }}>
                            <defs>
                                <linearGradient id="fillMetric" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#d26a3d" stopOpacity={0.55} />
                                    <stop offset="95%" stopColor="#d26a3d" stopOpacity={0.03} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="date"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                                minTickGap={28}
                                tickFormatter={formatShortDate}
                            />
                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                width={44}
                                allowDecimals={false}
                                tickFormatter={(value) => (metric === 'revenue' ? `S/ ${value}` : value)}
                            />
                            <ChartTooltip
                                content={
                                    <ChartTooltipContent
                                        indicator="line"
                                        labelFormatter={formatShortDate}
                                        formatter={(value) => (
                                            <span className="font-medium tabular-nums">
                                                {metric === 'revenue' ? formatMoney(value) : `${value} reservas`}
                                            </span>
                                        )}
                                    />
                                }
                            />
                            <Area
                                dataKey={metric}
                                type="monotone"
                                stroke="#d26a3d"
                                strokeWidth={2}
                                fill="url(#fillMetric)"
                            />
                        </AreaChart>
                    </ChartContainer>
                </CardContent>
            </Card>

            <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Servicios más pedidos</CardTitle>
                        <CardDescription>Reservas e ingresos por servicio.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-5">
                        {report.top_services.length === 0 && (
                            <p className="text-muted-foreground text-sm">Sin datos en este periodo.</p>
                        )}
                        {report.top_services.map((service) => (
                            <div key={service.name} className="grid gap-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="font-medium">{service.name}</span>
                                    <span className="text-muted-foreground tabular-nums">
                                        {service.bookings} reservas · {formatMoney(service.revenue)}
                                    </span>
                                </div>
                                <Progress value={(service.bookings / maxServiceBookings) * 100} />
                            </div>
                        ))}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Estado de las reservas</CardTitle>
                        <CardDescription>{totalStatus} reservas en el periodo.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={statusConfig} className="mx-auto aspect-auto h-[240px] w-full">
                            <PieChart>
                                <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="label" />} />
                                <Pie data={statusData} dataKey="count" nameKey="label" innerRadius={58} outerRadius={90} strokeWidth={2}>
                                    {statusData.map((item) => (
                                        <Cell key={item.status} fill={item.fill} />
                                    ))}
                                </Pie>
                                <ChartLegend content={<ChartLegendContent nameKey="label" />} />
                            </PieChart>
                        </ChartContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Días más fuertes</CardTitle>
                        <CardDescription>Reservas por día de la semana.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={countConfig} className="aspect-auto h-[220px] w-full">
                            <BarChart data={weekdayData} margin={{ left: 4, right: 4 }}>
                                <CartesianGrid vertical={false} />
                                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                                <YAxis tickLine={false} axisLine={false} width={28} allowDecimals={false} />
                                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                                <Bar dataKey="bookings" fill="#d26a3d" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ChartContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Horas más demandadas</CardTitle>
                        <CardDescription>Reservas por franja horaria.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {report.by_hour.length === 0 ? (
                            <p className="text-muted-foreground text-sm">Sin datos en este periodo.</p>
                        ) : (
                            <ChartContainer config={countConfig} className="aspect-auto h-[220px] w-full">
                                <BarChart data={report.by_hour} margin={{ left: 4, right: 4 }}>
                                    <CartesianGrid vertical={false} />
                                    <XAxis dataKey="hour" tickLine={false} axisLine={false} tickMargin={8} />
                                    <YAxis tickLine={false} axisLine={false} width={28} allowDecimals={false} />
                                    <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                                    <Bar dataKey="bookings" fill="var(--foreground)" fillOpacity={0.75} radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ChartContainer>
                        )}
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Clientes frecuentes</CardTitle>
                        <CardDescription>Quienes más han reservado en el periodo.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Cliente</TableHead>
                                    <TableHead className="text-right">Visitas</TableHead>
                                    <TableHead className="text-right">Gastado</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {report.top_customers.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-muted-foreground h-16 text-center">
                                            Sin datos en este periodo.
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
                                        <TableCell className="text-right tabular-nums">{formatMoney(customer.spent)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Próximas reservas</CardTitle>
                        <CardDescription>Las citas más cercanas pendientes o confirmadas.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-3">
                        {report.upcoming.length === 0 && (
                            <p className="text-muted-foreground text-sm">No hay reservas próximas.</p>
                        )}
                        {report.upcoming.map((booking) => (
                            <div
                                key={booking.id}
                                className="flex items-center justify-between gap-4 border-b pb-3 last:border-0 last:pb-0"
                            >
                                <div className="grid gap-0.5">
                                    <span className="text-sm font-medium">{booking.customer_name}</span>
                                    <span className="text-muted-foreground text-xs capitalize">
                                        {booking.service_name} · {formatDateTime(booking.starts_at)}
                                    </span>
                                </div>
                                <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                                    {bookingStatusLabels[booking.status]}
                                </Badge>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
