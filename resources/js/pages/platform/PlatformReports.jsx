import { useEffect, useState } from 'react';
import { CalendarDays, FileDown, LoaderCircle, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { apiGet } from '@/lib/api';
import { formatMoney } from '@/lib/format';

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

const presets = [
    { label: '7 días', days: 7 },
    { label: '30 días', days: 30 },
    { label: '90 días', days: 90 },
];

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

export function PlatformReports({ onOpenTenant }) {
    const [range, setRange] = useState(() => rangeForDays(30));
    const [activePreset, setActivePreset] = useState(30);
    const [data, setData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        setIsLoading(true);

        apiGet(`/api/v1/platform/reports/summary?from=${range.from}&to=${range.to}`)
            .then((payload) => {
                if (isMounted) {
                    setData(payload.data);
                }
            })
            .catch((error) => {
                if (isMounted) {
                    toast.error(error.message);
                }
            })
            .finally(() => {
                if (isMounted) {
                    setIsLoading(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, [range.from, range.to]);

    const applyPreset = (days) => {
        setActivePreset(days);
        setRange(rangeForDays(days));
    };

    const csvUrl = `/api/v1/platform/reports/bookings.csv?from=${range.from}&to=${range.to}`;
    const tenants = data?.tenants ?? [];
    const report = data?.report;
    const totalCustomers = tenants.reduce((sum, tenant) => sum + tenant.customers_in_period, 0);
    const totalRevenue = tenants.reduce((sum, tenant) => sum + tenant.revenue, 0);

    return (
        <div className="grid gap-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="grid gap-1">
                    <h2 className="text-xl font-semibold tracking-tight">Reportes de la plataforma</h2>
                    <p className="text-muted-foreground text-sm">
                        Actividad consolidada de todos los negocios: {range.from} a {range.to}.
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
                    <Button asChild className="col-span-2 w-full sm:w-auto">
                        <a href={csvUrl}>
                            <FileDown className="size-4" />
                            Descargar CSV
                        </a>
                    </Button>
                </div>
            </div>

            {isLoading || data === null ? (
                <div className="flex justify-center py-12">
                    <LoaderCircle className="text-primary size-6 animate-spin" />
                </div>
            ) : (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <KpiCard
                            label="Ingresos consolidados"
                            value={formatMoney(totalRevenue)}
                            detail="Suma de todos los negocios"
                        />
                        <KpiCard
                            label="Citas activas"
                            value={report.kpis.bookings.value}
                            detail={`${report.today_count} hoy · ${report.pending_count} pendientes`}
                        />
                        <KpiCard
                            label="Clientes atendidos"
                            value={totalCustomers}
                            detail="Clientes únicos en el periodo"
                        />
                        <KpiCard
                            label="Ticket promedio"
                            value={formatMoney(report.kpis.average_ticket.value)}
                            detail={`${tenants.length} negocios en plataforma`}
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <div className="grid gap-1">
                                    <CardDescription>Negocios activos</CardDescription>
                                    <CardTitle className="text-2xl">
                                        {tenants.filter((tenant) => tenant.status === 'active').length}
                                    </CardTitle>
                                </div>
                                <span className="bg-primary/15 text-primary flex size-9 items-center justify-center rounded-md">
                                    <Wallet className="size-4" />
                                </span>
                            </CardHeader>
                            <CardContent className="text-muted-foreground text-xs">
                                {tenants.length} negocios registrados en total
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <div className="grid gap-1">
                                    <CardDescription>Cancelaciones</CardDescription>
                                    <CardTitle className="text-2xl">{report.kpis.cancellation_rate.value}%</CardTitle>
                                </div>
                                <span className="bg-primary/15 text-primary flex size-9 items-center justify-center rounded-md">
                                    <CalendarDays className="size-4" />
                                </span>
                            </CardHeader>
                            <CardContent className="text-muted-foreground text-xs">
                                Sobre el total de citas del periodo
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Desempeño por negocio</CardTitle>
                            <CardDescription>Compara ingresos, citas y clientes de cada negocio.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Negocio</TableHead>
                                        <TableHead>Estado</TableHead>
                                        <TableHead className="text-right">Citas</TableHead>
                                        <TableHead className="text-right">Ingresos</TableHead>
                                        <TableHead className="text-right">Clientes</TableHead>
                                        <TableHead className="text-right">Equipo</TableHead>
                                        <TableHead className="text-right">Acciones</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {tenants.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-muted-foreground py-8 text-center">
                                                No hay negocios registrados.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                    {tenants.map((tenant) => (
                                        <TableRow key={tenant.id}>
                                            <TableCell>
                                                <div className="grid gap-0.5">
                                                    <span className="font-medium">{tenant.name}</span>
                                                    <span className="text-muted-foreground text-xs">
                                                        {tenant.slug} · {tenant.plan ?? '—'}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={tenant.status === 'active' ? 'default' : 'destructive'}>
                                                    {tenant.status_label}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">{tenant.bookings}</TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {formatMoney(tenant.revenue)}
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {tenant.customers_in_period}
                                                <span className="text-muted-foreground text-xs">
                                                    {' '}
                                                    / {tenant.total_customers}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">{tenant.users_count}</TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="sm" onClick={() => onOpenTenant(tenant)}>
                                                    Ver negocio
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    );
}
