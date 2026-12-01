import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { apiDelete, apiGet, apiPut } from '@/lib/api';
import { bookingStatusLabels, formatDateTime } from '@/lib/format';

const allStatuses = 'all';

export function BookingsPage() {
    const [bookings, setBookings] = useState(null);
    const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });
    const [statusFilter, setStatusFilter] = useState(allStatuses);
    const [dateFilter, setDateFilter] = useState('');
    const [page, setPage] = useState(1);
    const [bookingToDelete, setBookingToDelete] = useState(null);

    const loadBookings = useCallback(() => {
        const params = new URLSearchParams({ page });

        if (statusFilter !== allStatuses) {
            params.set('status', statusFilter);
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
    }, [page, statusFilter, dateFilter]);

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

    return (
        <Card>
            <CardHeader className="gap-4 md:flex-row md:items-end md:justify-between">
                <div className="grid gap-1.5">
                    <CardTitle>Reservas</CardTitle>
                    <CardDescription>Gestiona las citas que llegan desde la landing.</CardDescription>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Select
                        value={statusFilter}
                        onValueChange={(value) => {
                            setStatusFilter(value);
                            setPage(1);
                        }}
                    >
                        <SelectTrigger className="w-[170px]" aria-label="Filtrar por estado">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={allStatuses}>Todos los estados</SelectItem>
                            {Object.entries(bookingStatusLabels).map(([value, label]) => (
                                <SelectItem key={value} value={value}>
                                    {label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Input
                        type="date"
                        aria-label="Filtrar por fecha"
                        className="w-[160px]"
                        value={dateFilter}
                        onChange={(event) => {
                            setDateFilter(event.target.value);
                            setPage(1);
                        }}
                    />
                </div>
            </CardHeader>
            <CardContent className="grid gap-4">
                {bookings === null ? (
                    <div className="grid gap-2">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Cliente</TableHead>
                                <TableHead>Servicio</TableHead>
                                <TableHead>Fecha</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead className="w-[70px] text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {bookings.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-muted-foreground h-20 text-center">
                                        No hay reservas con estos filtros.
                                    </TableCell>
                                </TableRow>
                            )}
                            {bookings.map((booking) => (
                                <TableRow key={booking.id}>
                                    <TableCell>
                                        <div className="grid gap-0.5">
                                            <span className="font-medium">{booking.customer_name}</span>
                                            <span className="text-muted-foreground text-xs">
                                                {booking.customer_phone}
                                                {booking.customer_email ? ` · ${booking.customer_email}` : ''}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{booking.service_name}</TableCell>
                                    <TableCell className="capitalize">{formatDateTime(booking.starts_at)}</TableCell>
                                    <TableCell>
                                        <Select value={booking.status} onValueChange={(value) => changeStatus(booking, value)}>
                                            <SelectTrigger className="w-[150px]" aria-label="Cambiar estado">
                                                <SelectValue>
                                                    <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                                                        {bookingStatusLabels[booking.status]}
                                                    </Badge>
                                                </SelectValue>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(bookingStatusLabels).map(([value, label]) => (
                                                    <SelectItem key={value} value={value}>
                                                        {label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            aria-label="Eliminar reserva"
                                            onClick={() => setBookingToDelete(booking)}
                                        >
                                            <Trash2 />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}

                <div className="flex items-center justify-between">
                    <span className="text-muted-foreground text-sm">
                        Página {pagination.current_page} de {pagination.last_page}
                    </span>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="icon"
                            aria-label="Página anterior"
                            disabled={pagination.current_page <= 1}
                            onClick={() => setPage((previous) => previous - 1)}
                        >
                            <ChevronLeft />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            aria-label="Página siguiente"
                            disabled={pagination.current_page >= pagination.last_page}
                            onClick={() => setPage((previous) => previous + 1)}
                        >
                            <ChevronRight />
                        </Button>
                    </div>
                </div>
            </CardContent>

            <Dialog open={bookingToDelete !== null} onOpenChange={(isOpen) => !isOpen && setBookingToDelete(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Eliminar reserva</DialogTitle>
                        <DialogDescription>
                            Se eliminará la reserva de {bookingToDelete?.customer_name}. Esta acción no se puede deshacer.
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
        </Card>
    );
}
