import { useCallback, useEffect, useState } from 'react';
import {
    CalendarDays,
    Check,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Clock,
    Eye,
    FileDown,
    Mail,
    MessageCircle,
    MessageSquareText,
    Phone,
    Plus,
    RotateCcw,
    Scissors,
    Search,
    Trash2,
    X,
} from 'lucide-react';
import { toast } from 'sonner';
import { NewBookingDialog } from '@/components/admin/NewBookingDialog';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { apiDelete, apiGet, apiPut } from '@/lib/api';
import { bookingStatusLabels, formatMoney } from '@/lib/format';

const allStatuses = 'all';
const allServices = 'all';
const allScopes = 'all';
const perPageOptions = [10, 15, 25, 50];
const validScopes = ['upcoming', 'today', 'past'];

const statusDotColors = {
    pending: 'bg-amber-400',
    confirmed: 'bg-primary',
    completed: 'bg-emerald-500',
    cancelled: 'bg-red-500',
};

const getInitials = (name) =>
    String(name ?? '')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('') || '?';

const formatDayPart = (isoString) =>
    new Date(isoString).toLocaleDateString('es-PE', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
    });

const formatTimePart = (isoString) =>
    new Date(isoString).toLocaleTimeString('es-PE', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });

const formatInputDate = (isoString) => {
    const date = new Date(isoString);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${date.getFullYear()}-${month}-${day}`;
};

const buildWhatsAppLink = (booking, dateValue, timeValue) => {
    const digits = String(booking.customer_phone ?? '').replace(/\D/g, '');
    const formattedDate = dateValue
        ? new Date(`${dateValue}T00:00:00`).toLocaleDateString('es-PE', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
          })
        : formatDayPart(booking.starts_at);
    const timeText = timeValue || formatTimePart(booking.starts_at);
    const message = `Hola ${booking.customer_name}, te escribimos por tu reserva de ${booking.service_name}. Tu horario quedó para el ${formattedDate} a las ${timeText}. ¿Te viene bien?`;

    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
};

const todayDateKey = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${now.getFullYear()}-${month}-${day}`;
};

const readUrlFilters = () => {
    const params = new URLSearchParams(window.location.search);
    const parsedPage = Number(params.get('page'));
    const parsedPerPage = Number(params.get('per_page'));
    const status = params.get('status');
    const scope = params.get('scope');
    const serviceId = params.get('service_id');

    return {
        page: Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1,
        perPage: perPageOptions.includes(parsedPerPage) ? parsedPerPage : 15,
        status: status && Object.hasOwn(bookingStatusLabels, status) ? status : allStatuses,
        serviceId: serviceId && /^\d+$/.test(serviceId) ? serviceId : allServices,
        scope: scope && validScopes.includes(scope) ? scope : allScopes,
        query: params.get('q') ?? '',
        date: params.get('date') ?? '',
    };
};

const buildPageItems = (currentPage, lastPage) => {
    if (lastPage <= 7) {
        return Array.from({ length: lastPage }, (_, index) => index + 1);
    }

    const pages = new Set([1, lastPage, currentPage - 1, currentPage, currentPage + 1]);
    const sorted = [...pages].filter((num) => num >= 1 && num <= lastPage).sort((a, b) => a - b);
    const items = [];

    for (let index = 0; index < sorted.length; index += 1) {
        const value = sorted[index];
        const previous = sorted[index - 1];

        if (previous !== undefined && value - previous > 1) {
            items.push(`ellipsis-${value}`);
        }

        items.push(value);
    }

    return items;
};

export function BookingsPage() {
    const initial = readUrlFilters();
    const [bookings, setBookings] = useState(null);
    const [services, setServices] = useState([]);
    const [pagination, setPagination] = useState({ current_page: initial.page, last_page: 1, total: 0, from: 0, to: 0 });
    const [searchInput, setSearchInput] = useState(initial.query);
    const [debouncedQuery, setDebouncedQuery] = useState(initial.query);
    const [statusFilter, setStatusFilter] = useState(initial.status);
    const [serviceFilter, setServiceFilter] = useState(initial.serviceId);
    const [scopeFilter, setScopeFilter] = useState(initial.scope);
    const [dateFilter, setDateFilter] = useState(initial.date);
    const [page, setPage] = useState(initial.page);
    const [perPage, setPerPage] = useState(initial.perPage);
    const [bookingToDelete, setBookingToDelete] = useState(null);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [notesDraft, setNotesDraft] = useState('');
    const [dateDraft, setDateDraft] = useState('');
    const [timeDraft, setTimeDraft] = useState('');
    const [discountTypeDraft, setDiscountTypeDraft] = useState('percent');
    const [discountValueDraft, setDiscountValueDraft] = useState('0');
    const [discountReasonDraft, setDiscountReasonDraft] = useState('');
    const [notifyEmailDraft, setNotifyEmailDraft] = useState(false);
    const [isSavingDetails, setIsSavingDetails] = useState(false);
    const [isNewOpen, setIsNewOpen] = useState(false);

    useEffect(() => {
        apiGet('/api/v1/admin/services')
            .then((payload) => setServices(payload.data))
            .catch(() => {});
    }, []);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            setDebouncedQuery(searchInput.trim());
        }, 250);

        return () => clearTimeout(timeoutId);
    }, [searchInput]);

    useEffect(() => {
        const params = new URLSearchParams();

        if (page > 1) {
            params.set('page', String(page));
        }

        if (perPage !== 15) {
            params.set('per_page', String(perPage));
        }

        if (debouncedQuery) {
            params.set('q', debouncedQuery);
        }

        if (statusFilter !== allStatuses) {
            params.set('status', statusFilter);
        }

        if (serviceFilter !== allServices) {
            params.set('service_id', serviceFilter);
        }

        if (scopeFilter !== allScopes) {
            params.set('scope', scopeFilter);
        }

        if (dateFilter) {
            params.set('date', dateFilter);
        }

        const search = params.toString();
        const nextUrl = `${window.location.pathname}${search ? `?${search}` : ''}`;

        if (nextUrl !== `${window.location.pathname}${window.location.search}`) {
            window.history.replaceState(null, '', nextUrl);
        }
    }, [page, perPage, debouncedQuery, statusFilter, serviceFilter, scopeFilter, dateFilter]);

    useEffect(() => {
        const syncFromUrl = () => {
            const next = readUrlFilters();
            setPage(next.page);
            setPerPage(next.perPage);
            setSearchInput(next.query);
            setDebouncedQuery(next.query);
            setStatusFilter(next.status);
            setServiceFilter(next.serviceId);
            setScopeFilter(next.scope);
            setDateFilter(next.date);
        };

        window.addEventListener('popstate', syncFromUrl);

        return () => window.removeEventListener('popstate', syncFromUrl);
    }, []);

    const loadBookings = useCallback(() => {
        const params = new URLSearchParams({
            page: String(page),
            per_page: String(perPage),
        });

        if (debouncedQuery) {
            params.set('q', debouncedQuery);
        }

        if (statusFilter !== allStatuses) {
            params.set('status', statusFilter);
        }

        if (serviceFilter !== allServices) {
            params.set('service_id', serviceFilter);
        }

        if (scopeFilter !== allScopes) {
            params.set('scope', scopeFilter);
        }

        if (dateFilter) {
            params.set('date', dateFilter);
        }

        return apiGet(`/api/v1/admin/bookings?${params.toString()}`)
            .then((payload) => {
                setBookings(payload.data);
                setPagination(payload.meta);
            })
            .catch((error) => toast.error(error.message));
    }, [page, perPage, debouncedQuery, statusFilter, serviceFilter, scopeFilter, dateFilter]);

    useEffect(() => {
        loadBookings();
    }, [loadBookings]);

    const changeStatus = async (booking, status) => {
        try {
            await apiPut(`/api/v1/admin/bookings/${booking.id}`, { status, notes: booking.notes });
            toast.success('Estado actualizado.');
            await loadBookings();
        } catch (error) {
            toast.error(error.message);
        }
    };

    const openDetails = (booking) => {
        setSelectedBooking(booking);
        setNotesDraft(booking.notes ?? '');
        setDateDraft(formatInputDate(booking.starts_at));
        setTimeDraft(formatTimePart(booking.starts_at));
        const isFixedAmount = (booking.discount_percent ?? 0) === 0 && (booking.discount_amount ?? 0) > 0;
        setDiscountTypeDraft(isFixedAmount ? 'amount' : 'percent');
        setDiscountValueDraft(String(isFixedAmount ? booking.discount_amount : (booking.discount_percent ?? 0)));
        setDiscountReasonDraft(booking.discount_reason ?? '');
        setNotifyEmailDraft(false);
    };

    const saveDetails = async () => {
        if (!selectedBooking) {
            return;
        }

        setIsSavingDetails(true);

        try {
            const payload = await apiPut(`/api/v1/admin/bookings/${selectedBooking.id}`, {
                status: selectedBooking.status,
                notes: notesDraft || null,
                date: dateDraft,
                time: timeDraft,
                discount_percent: discountTypeDraft === 'percent' ? Number(discountValueDraft || 0) : 0,
                discount_amount: discountTypeDraft === 'amount' ? Number(discountValueDraft || 0) : null,
                discount_reason: discountReasonDraft || null,
                notify_email: notifyEmailDraft,
            });
            toast.success(
                payload?.meta?.email_sent
                    ? 'Reserva actualizada y correo enviado al cliente.'
                    : 'Reserva actualizada.'
            );
            setSelectedBooking(null);
            await loadBookings();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsSavingDetails(false);
        }
    };

    const confirmDelete = async () => {
        try {
            await apiDelete(`/api/v1/admin/bookings/${bookingToDelete.id}`);
            toast.success('Reserva eliminada.');
            setBookingToDelete(null);
            await loadBookings();
        } catch (error) {
            toast.error(error.message);
            setBookingToDelete(null);
        }
    };

    const hasActiveFilters =
        Boolean(searchInput.trim()) ||
        statusFilter !== allStatuses ||
        serviceFilter !== allServices ||
        scopeFilter !== allScopes ||
        Boolean(dateFilter);

    const resetFilters = () => {
        setSearchInput('');
        setDebouncedQuery('');
        setStatusFilter(allStatuses);
        setServiceFilter(allServices);
        setScopeFilter(allScopes);
        setDateFilter('');
        setPage(1);
    };

    const pageItems = buildPageItems(pagination.current_page, pagination.last_page);

    return (
        <div className="grid gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="grid gap-1">
                    <div className="flex items-center gap-2.5">
                        <h2 className="text-xl font-semibold tracking-tight">Reservas</h2>
                        <Badge variant="secondary" className="tabular-nums">
                            {pagination.total ?? 0}
                        </Badge>
                    </div>
                    <p className="text-muted-foreground text-sm">
                        Administra las citas, confirma horarios y revisa los detalles de cada cliente.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" asChild>
                        <a href="/api/v1/admin/reports/pdf">
                            <FileDown className="size-4" />
                            Descargar PDF
                        </a>
                    </Button>
                    <Button size="sm" onClick={() => setIsNewOpen(true)}>
                        <Plus className="size-4" />
                        Nueva reserva
                    </Button>
                </div>
            </div>

            <div className="grid gap-3">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
                    <div className="relative sm:col-span-2 lg:min-w-[240px] lg:flex-1">
                        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                        <Input
                            type="search"
                            value={searchInput}
                            placeholder="Buscar cliente por nombre, teléfono, correo, nota o #ID..."
                            aria-label="Buscar cliente"
                            onChange={(event) => {
                                setSearchInput(event.target.value);
                                setPage(1);
                            }}
                            className="h-9 w-full pr-8 pl-9"
                        />
                        {searchInput && (
                            <button
                                type="button"
                                aria-label="Limpiar búsqueda"
                                onClick={() => {
                                    setSearchInput('');
                                    setDebouncedQuery('');
                                    setPage(1);
                                }}
                                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0"
                            >
                                <X className="size-3.5" />
                            </button>
                        )}
                    </div>

                    <Select
                        value={serviceFilter}
                        onValueChange={(value) => {
                            setServiceFilter(value);
                            setPage(1);
                        }}
                    >
                        <SelectTrigger className="h-9 w-full text-xs lg:w-[190px]" aria-label="Filtrar por servicio">
                            <SelectValue placeholder="Todos los servicios" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={allServices}>Todos los servicios</SelectItem>
                            {services.map((service) => (
                                <SelectItem key={service.id} value={String(service.id)}>
                                    {service.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Input
                        type="date"
                        aria-label="Filtrar por fecha"
                        className="h-9 w-full lg:w-[160px]"
                        value={dateFilter}
                        onChange={(event) => {
                            setDateFilter(event.target.value);
                            setScopeFilter(allScopes);
                            setPage(1);
                        }}
                    />

                    {hasActiveFilters && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-9 w-full text-xs sm:col-span-2 lg:w-auto"
                            onClick={resetFilters}
                        >
                            <RotateCcw className="size-3.5" />
                            Limpiar filtros
                        </Button>
                    )}
                </div>

                <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="max-w-full overflow-x-auto">
                        <Tabs
                            value={statusFilter}
                            onValueChange={(value) => {
                                setStatusFilter(value);
                                setPage(1);
                            }}
                        >
                            <TabsList className="inline-flex h-auto w-max min-w-full sm:w-auto">
                                <TabsTrigger value={allStatuses}>Todas</TabsTrigger>
                                <TabsTrigger value="pending">Pendientes</TabsTrigger>
                                <TabsTrigger value="confirmed">Confirmadas</TabsTrigger>
                                <TabsTrigger value="completed">Completadas</TabsTrigger>
                                <TabsTrigger value="cancelled">Canceladas</TabsTrigger>
                            </TabsList>
                        </Tabs>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center">
                        {[
                            { value: 'upcoming', label: 'Próximas' },
                            { value: 'today', label: 'Hoy' },
                            { value: 'past', label: 'Pasadas' },
                        ].map((option) => (
                            <Button
                                key={option.value}
                                type="button"
                                size="sm"
                                variant={scopeFilter === option.value ? 'default' : 'outline'}
                                className="h-8 text-xs"
                                onClick={() => {
                                    setScopeFilter((previous) =>
                                        previous === option.value ? allScopes : option.value
                                    );
                                    setDateFilter('');
                                    setPage(1);
                                }}
                            >
                                {option.value === 'today' && <CalendarDays className="size-3.5" />}
                                {option.label}
                            </Button>
                        ))}
                    </div>
                </div>
            </div>

            <Card className="overflow-hidden py-0">
                <CardContent className="p-0">
                    {bookings === null ? (
                        <div className="grid gap-3 p-5">
                            {[0, 1, 2, 3, 4].map((index) => (
                                <Skeleton key={index} className="h-14 w-full rounded-lg" />
                            ))}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/40 hover:bg-muted/40">
                                    <TableHead className="pl-5 text-xs font-medium">Cliente</TableHead>
                                    <TableHead className="text-xs font-medium">Servicio</TableHead>
                                    <TableHead className="text-xs font-medium">Fecha y hora</TableHead>
                                    <TableHead className="text-xs font-medium">Observaciones</TableHead>
                                    <TableHead className="text-xs font-medium">Estado</TableHead>
                                    <TableHead className="pr-5 text-right text-xs font-medium">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {bookings.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-muted-foreground h-32 text-center">
                                            No hay reservas con estos filtros.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {bookings.map((booking) => (
                                    <TableRow key={booking.id} className="group">
                                        <TableCell className="py-3.5 pl-5">
                                            <div className="flex items-center gap-3">
                                                <span className="bg-primary/15 text-primary flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                                                    {getInitials(booking.customer_name)}
                                                </span>
                                                <div className="grid gap-0.5">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span className="font-medium leading-tight">
                                                            {booking.customer_name}
                                                        </span>
                                                        {booking.is_vip_customer && (
                                                            <Badge className="h-4 px-1.5 text-[10px]">VIP</Badge>
                                                        )}
                                                        {booking.is_frequent_customer && (
                                                            <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                                                                Frecuente · {booking.customer_visits_count}
                                                            </Badge>
                                                        )}
                                                        {!booking.is_frequent_customer && booking.customer_visits_count > 0 && (
                                                            <span className="text-muted-foreground text-[11px]">
                                                                ({booking.customer_visits_count}{' '}
                                                                {booking.customer_visits_count === 1 ? 'visita' : 'visitas'})
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span className="text-muted-foreground inline-flex items-center gap-1.5 text-xs">
                                                        <Phone className="size-3" />
                                                        {booking.customer_phone}
                                                    </span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-3.5">
                                            <div className="grid gap-0.5">
                                                <span className="font-medium">{booking.service_name}</span>
                                                {booking.service_price !== undefined && (
                                                    <div className="flex flex-wrap items-center gap-1.5 text-xs tabular-nums">
                                                        {booking.discount_amount > 0 || booking.discount_percent > 0 ? (
                                                            <>
                                                                <span className="text-muted-foreground line-through">
                                                                    {formatMoney(booking.original_price ?? booking.service_price)}
                                                                </span>
                                                                <span className="text-foreground font-medium">
                                                                    {formatMoney(booking.final_price)}
                                                                </span>
                                                                <Badge variant="outline" className="h-4 px-1 text-[10px]">
                                                                    {booking.discount_percent > 0
                                                                        ? `-${booking.discount_percent}%`
                                                                        : `-${formatMoney(booking.discount_amount)}`}
                                                                </Badge>
                                                            </>
                                                        ) : (
                                                            <span className="text-muted-foreground">
                                                                {formatMoney(booking.final_price ?? booking.service_price)}
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-3.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-sm font-medium capitalize">
                                                    {formatDayPart(booking.starts_at)}
                                                </span>
                                                <span className="bg-muted text-muted-foreground inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium tabular-nums">
                                                    <Clock className="size-3" />
                                                    {formatTimePart(booking.starts_at)}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="max-w-[220px] py-3.5">
                                            <button
                                                type="button"
                                                onClick={() => openDetails(booking)}
                                                title={booking.notes || 'Agregar observación'}
                                                className="hover:text-foreground flex w-full cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-left text-xs transition-colors"
                                            >
                                                <MessageSquareText
                                                    className={`size-3.5 shrink-0 ${
                                                        booking.notes ? 'text-primary' : 'text-muted-foreground/50'
                                                    }`}
                                                />
                                                <span
                                                    className={`truncate ${
                                                        booking.notes ? 'text-foreground' : 'text-muted-foreground/60'
                                                    }`}
                                                >
                                                    {booking.notes || 'Sin observaciones'}
                                                </span>
                                            </button>
                                        </TableCell>
                                        <TableCell className="py-3.5">
                                            <Select
                                                value={booking.status}
                                                onValueChange={(value) => changeStatus(booking, value)}
                                            >
                                                <SelectTrigger className="h-8 w-[144px] text-xs" aria-label="Cambiar estado">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Object.entries(bookingStatusLabels).map(([value, label]) => (
                                                        <SelectItem key={value} value={value}>
                                                            <span className="flex items-center gap-2">
                                                                <span
                                                                    className={`size-2 rounded-full ${statusDotColors[value]}`}
                                                                />
                                                                <span>{label}</span>
                                                            </span>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </TableCell>
                                        <TableCell className="py-3.5 pr-5 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                {booking.status === 'pending' && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="text-emerald-500 hover:text-emerald-400 size-8"
                                                        aria-label="Confirmar reserva"
                                                        onClick={() => changeStatus(booking, 'confirmed')}
                                                    >
                                                        <Check className="size-4" />
                                                    </Button>
                                                )}
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8"
                                                    aria-label="Ver detalle"
                                                    onClick={() => openDetails(booking)}
                                                >
                                                    <Eye className="size-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-muted-foreground hover:text-destructive size-8"
                                                    aria-label="Eliminar reserva"
                                                    onClick={() => setBookingToDelete(booking)}
                                                >
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                            </Table>
                        </div>
                    )}

                    <div className="bg-muted/20 flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3">
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="text-muted-foreground text-xs tabular-nums">
                                {pagination.total > 0
                                    ? `Mostrando ${pagination.from ?? 0}–${pagination.to ?? 0} de ${pagination.total}`
                                    : 'Sin resultados'}
                            </span>
                            <div className="flex items-center gap-2">
                                <span className="text-muted-foreground text-xs">Por página</span>
                                <Select
                                    value={String(perPage)}
                                    onValueChange={(value) => {
                                        setPerPage(Number(value));
                                        setPage(1);
                                    }}
                                >
                                    <SelectTrigger className="h-8 w-[72px] text-xs" aria-label="Registros por página">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {perPageOptions.map((option) => (
                                            <SelectItem key={option} value={String(option)}>
                                                {option}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="flex items-center gap-1">
                            <Button
                                variant="outline"
                                size="icon"
                                className="size-8"
                                aria-label="Primera página"
                                disabled={pagination.current_page <= 1}
                                onClick={() => setPage(1)}
                            >
                                <ChevronsLeft className="size-4" />
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="size-8"
                                aria-label="Página anterior"
                                disabled={pagination.current_page <= 1}
                                onClick={() => setPage((previous) => Math.max(1, previous - 1))}
                            >
                                <ChevronLeft className="size-4" />
                            </Button>

                            {pageItems.map((item) =>
                                typeof item === 'string' ? (
                                    <span
                                        key={item}
                                        className="text-muted-foreground flex size-8 items-center justify-center text-xs"
                                    >
                                        ...
                                    </span>
                                ) : (
                                    <Button
                                        key={item}
                                        variant={item === pagination.current_page ? 'default' : 'outline'}
                                        size="icon"
                                        className="size-8 text-xs tabular-nums"
                                        aria-label={`Ir a página ${item}`}
                                        aria-current={item === pagination.current_page ? 'page' : undefined}
                                        onClick={() => setPage(item)}
                                    >
                                        {item}
                                    </Button>
                                )
                            )}

                            <Button
                                variant="outline"
                                size="icon"
                                className="size-8"
                                aria-label="Página siguiente"
                                disabled={pagination.current_page >= pagination.last_page}
                                onClick={() => setPage((previous) => Math.min(pagination.last_page, previous + 1))}
                            >
                                <ChevronRight className="size-4" />
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="size-8"
                                aria-label="Última página"
                                disabled={pagination.current_page >= pagination.last_page}
                                onClick={() => setPage(pagination.last_page)}
                            >
                                <ChevronsRight className="size-4" />
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Dialog open={selectedBooking !== null} onOpenChange={(isOpen) => !isOpen && setSelectedBooking(null)}>
                <DialogContent className="sm:max-w-lg">
                    {selectedBooking && (
                        <div className="grid gap-4">
                            <DialogHeader>
                                <DialogTitle>
                                    Reserva #{selectedBooking.reference_code ?? String(selectedBooking.id).slice(-6).toUpperCase()}
                                </DialogTitle>
                                <DialogDescription>
                                    Reprograma el horario, edita observaciones o avisa al cliente.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="bg-muted/30 grid gap-2 rounded-lg border p-3.5 text-sm">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-medium">{selectedBooking.customer_name}</span>
                                    <Badge variant="secondary">{bookingStatusLabels[selectedBooking.status]}</Badge>
                                </div>
                                <div className="flex flex-wrap gap-x-4 gap-y-1">
                                    <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                                        <Phone className="size-3.5" />
                                        {selectedBooking.customer_phone}
                                    </span>
                                    {selectedBooking.customer_email && (
                                        <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                                            <Mail className="size-3.5" />
                                            {selectedBooking.customer_email}
                                        </span>
                                    )}
                                    <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                                        <Scissors className="size-3.5" />
                                        {selectedBooking.service_name}
                                        {selectedBooking.service_price !== undefined
                                            ? ` · ${formatMoney(selectedBooking.service_price)}`
                                            : ''}
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="grid gap-1.5">
                                    <label htmlFor="reschedule-date" className="text-xs font-medium">
                                        Fecha
                                    </label>
                                    <Input
                                        id="reschedule-date"
                                        type="date"
                                        min={todayDateKey()}
                                        value={dateDraft}
                                        onChange={(event) => setDateDraft(event.target.value)}
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <label htmlFor="reschedule-time" className="text-xs font-medium">
                                        Hora
                                    </label>
                                    <Input
                                        id="reschedule-time"
                                        type="time"
                                        value={timeDraft}
                                        onChange={(event) => setTimeDraft(event.target.value)}
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <label htmlFor="booking-discount-value" className="text-xs font-medium">
                                        Descuento
                                    </label>
                                    <div className="flex gap-2">
                                        <Select value={discountTypeDraft} onValueChange={setDiscountTypeDraft}>
                                            <SelectTrigger className="w-20 shrink-0" aria-label="Tipo de descuento">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="percent">%</SelectItem>
                                                <SelectItem value="amount">S/</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Input
                                            id="booking-discount-value"
                                            type="number"
                                            min={0}
                                            max={discountTypeDraft === 'percent' ? 100 : undefined}
                                            step={discountTypeDraft === 'amount' ? '0.50' : '1'}
                                            value={discountValueDraft}
                                            onChange={(event) => setDiscountValueDraft(event.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="grid gap-1.5">
                                    <label htmlFor="booking-discount-reason" className="text-xs font-medium">
                                        Motivo del descuento
                                    </label>
                                    <Input
                                        id="booking-discount-reason"
                                        type="text"
                                        placeholder="Ej. Cliente frecuente, cortesía..."
                                        value={discountReasonDraft}
                                        onChange={(event) => setDiscountReasonDraft(event.target.value)}
                                    />
                                </div>
                            </div>

                            {selectedBooking.customer_email ? (
                                <div className="flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5">
                                    <div className="grid gap-0.5">
                                        <label
                                            htmlFor="notify-email-switch"
                                            className="cursor-pointer text-xs font-medium"
                                        >
                                            Avisar por correo si cambia el horario
                                        </label>
                                        <span className="text-muted-foreground text-[11px]">
                                            Opcional · se enviará a {selectedBooking.customer_email}
                                        </span>
                                    </div>
                                    <Switch
                                        id="notify-email-switch"
                                        checked={notifyEmailDraft}
                                        onCheckedChange={setNotifyEmailDraft}
                                    />
                                </div>
                            ) : (
                                <p className="text-muted-foreground text-xs">
                                    Este cliente no registró correo electrónico. Puedes avisarle gratis por WhatsApp.
                                </p>
                            )}

                            <div className="grid gap-1.5">
                                <label htmlFor="booking-notes" className="text-xs font-medium">
                                    Observaciones
                                </label>
                                <Textarea
                                    id="booking-notes"
                                    rows={3}
                                    placeholder="Preferencias del cliente, observaciones..."
                                    value={notesDraft}
                                    onChange={(event) => setNotesDraft(event.target.value)}
                                />
                            </div>
                            <DialogFooter className="flex-wrap gap-2 sm:justify-between">
                                <Button variant="outline" size="sm" asChild>
                                    <a
                                        href={buildWhatsAppLink(selectedBooking, dateDraft, timeDraft)}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <MessageCircle className="size-4" />
                                        Avisar por WhatsApp
                                    </a>
                                </Button>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" onClick={() => setSelectedBooking(null)}>
                                        Cerrar
                                    </Button>
                                    <Button onClick={saveDetails} disabled={isSavingDetails}>
                                        Guardar cambios
                                    </Button>
                                </div>
                            </DialogFooter>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            <Dialog open={bookingToDelete !== null} onOpenChange={(isOpen) => !isOpen && setBookingToDelete(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Eliminar reserva</DialogTitle>
                        <DialogDescription>
                            Se eliminará la reserva de {bookingToDelete?.customer_name}. Esta acción no se puede
                            deshacer.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setBookingToDelete(null)}>
                            Cancelar
                        </Button>
                        <Button variant="destructive" onClick={confirmDelete}>
                            Eliminar
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <NewBookingDialog
                open={isNewOpen}
                onOpenChange={setIsNewOpen}
                services={services}
                onCreated={loadBookings}
            />
        </div>
    );
}
