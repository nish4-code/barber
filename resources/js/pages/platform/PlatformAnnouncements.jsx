import { useCallback, useEffect, useState } from 'react';
import { LoaderCircle, Megaphone, Plus, RefreshCcw, Trash2 } from 'lucide-react';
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
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { apiDelete, apiGet, apiPost } from '@/lib/api';
import { formatDateTime } from '@/lib/format';

const levels = [
    { value: 'info', label: 'Informativo' },
    { value: 'warning', label: 'Importante' },
    { value: 'success', label: 'Novedad' },
];

const levelVariants = {
    info: 'secondary',
    warning: 'destructive',
    success: 'default',
};

const initialForm = {
    title: '',
    body: '',
    level: 'info',
    audience: 'all',
};

function AnnouncementDialog({ open, tenants, onClose, onSaved }) {
    const [form, setForm] = useState(initialForm);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (open) {
            setForm(initialForm);
        }
    }, [open]);

    const submit = async (event) => {
        event.preventDefault();
        setIsSubmitting(true);

        try {
            await apiPost('/api/v1/platform/announcements', {
                title: form.title,
                body: form.body,
                level: form.level,
                tenant_id: form.audience === 'all' ? null : form.audience,
            });
            toast.success('Comunicado enviado.');
            onClose();
            onSaved();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Nuevo comunicado</DialogTitle>
                    <DialogDescription>
                        El mensaje aparecerá en la campana de notificaciones del panel de los negocios.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="grid gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="announcement-title">Título</Label>
                        <Input
                            id="announcement-title"
                            required
                            maxLength={120}
                            value={form.title}
                            onChange={(event) => setForm((previous) => ({ ...previous, title: event.target.value }))}
                            placeholder="Mantenimiento programado"
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="announcement-body">Mensaje</Label>
                        <Textarea
                            id="announcement-body"
                            required
                            maxLength={2000}
                            rows={5}
                            value={form.body}
                            onChange={(event) => setForm((previous) => ({ ...previous, body: event.target.value }))}
                            placeholder="Detalla el aviso que recibirán los negocios."
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2">
                            <Label htmlFor="announcement-level">Tipo</Label>
                            <Select
                                value={form.level}
                                onValueChange={(value) => setForm((previous) => ({ ...previous, level: value }))}
                            >
                                <SelectTrigger id="announcement-level">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {levels.map((level) => (
                                        <SelectItem key={level.value} value={level.value}>
                                            {level.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="announcement-audience">Destinatarios</Label>
                            <Select
                                value={form.audience}
                                onValueChange={(value) => setForm((previous) => ({ ...previous, audience: value }))}
                            >
                                <SelectTrigger id="announcement-audience">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Todos los negocios</SelectItem>
                                    {tenants.map((tenant) => (
                                        <SelectItem key={tenant.id} value={tenant.id}>
                                            {tenant.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && <LoaderCircle className="animate-spin" />}
                            Enviar comunicado
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export function PlatformAnnouncements({ tenants }) {
    const [announcements, setAnnouncements] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const loadAnnouncements = useCallback(async () => {
        setIsLoading(true);

        try {
            const payload = await apiGet('/api/v1/platform/announcements');
            setAnnouncements(payload.data);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAnnouncements();
    }, [loadAnnouncements]);

    const removeAnnouncement = async (announcement) => {
        try {
            await apiDelete(`/api/v1/platform/announcements/${announcement.id}`);
            toast.success('Comunicado eliminado.');
            await loadAnnouncements();
        } catch (error) {
            toast.error(error.message);
        }
    };

    return (
        <div className="grid gap-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="grid gap-1">
                    <h2 className="text-xl font-semibold tracking-tight">Comunicados</h2>
                    <p className="text-muted-foreground text-sm">
                        Envía avisos a todos los negocios o a uno específico; llegan a su campana de notificaciones.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={loadAnnouncements} disabled={isLoading}>
                        <RefreshCcw className={isLoading ? 'size-4 animate-spin' : 'size-4'} />
                        Actualizar
                    </Button>
                    <Button size="sm" onClick={() => setIsDialogOpen(true)}>
                        <Plus className="size-4" />
                        Nuevo comunicado
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Historial</CardTitle>
                    <CardDescription>Comunicados enviados y lecturas por parte de los negocios.</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex justify-center py-10">
                            <LoaderCircle className="text-muted-foreground size-6 animate-spin" />
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Comunicado</TableHead>
                                    <TableHead>Destinatarios</TableHead>
                                    <TableHead>Tipo</TableHead>
                                    <TableHead>Enviado</TableHead>
                                    <TableHead className="text-right">Lecturas</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {announcements.map((announcement) => (
                                    <TableRow key={announcement.id}>
                                        <TableCell className="max-w-sm">
                                            <div className="grid gap-0.5">
                                                <span className="font-medium">{announcement.title}</span>
                                                <span className="text-muted-foreground line-clamp-1 text-xs">
                                                    {announcement.body}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {announcement.audience === 'all' ? (
                                                <Badge variant="secondary">Todos</Badge>
                                            ) : (
                                                <span className="text-sm">{announcement.tenant?.name}</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={levelVariants[announcement.level] ?? 'secondary'}>
                                                {announcement.level_label}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground text-xs">
                                            {announcement.published_at
                                                ? formatDateTime(announcement.published_at)
                                                : 'Borrador'}
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums">
                                            {announcement.reads_count}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => removeAnnouncement(announcement)}
                                                aria-label={`Eliminar ${announcement.title}`}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {announcements.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-muted-foreground py-10 text-center">
                                            <Megaphone className="text-muted-foreground mx-auto mb-2 size-5" />
                                            Aún no has enviado comunicados.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <AnnouncementDialog
                open={isDialogOpen}
                tenants={tenants}
                onClose={() => setIsDialogOpen(false)}
                onSaved={loadAnnouncements}
            />
        </div>
    );
}
