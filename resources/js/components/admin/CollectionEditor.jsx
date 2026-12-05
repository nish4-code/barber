import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical, LoaderCircle, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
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
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { FormField } from '@/components/admin/FormField';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import { apiDelete, apiGet, apiPost, apiPut } from '@/lib/api';

function FieldControl({ field, value, onChange }) {
    const inputId = `field-${field.name}`;

    if (field.type === 'image') {
        return <ImageUploadField label="" path={value} onUploaded={onChange} />;
    }

    if (field.type === 'textarea') {
        return <Textarea id={inputId} value={value} rows={3} onChange={(event) => onChange(event.target.value)} />;
    }

    if (field.type === 'switch') {
        return <Switch id={inputId} checked={Boolean(value)} onCheckedChange={onChange} />;
    }

    if (field.type === 'select') {
        return (
            <Select value={String(value)} onValueChange={onChange}>
                <SelectTrigger id={inputId} className="w-full">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {field.options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        );
    }

    return (
        <Input
            id={inputId}
            type={field.type === 'number' ? 'number' : 'text'}
            step={field.step}
            value={value}
            onChange={(event) => onChange(event.target.value)}
        />
    );
}

export function CollectionEditor({
    title,
    description,
    endpoint,
    reorderResource,
    itemLabel,
    fields,
    columns,
    emptyValues,
}) {
    const [items, setItems] = useState(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [values, setValues] = useState(emptyValues);
    const [isSaving, setIsSaving] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [draggedId, setDraggedId] = useState(null);
    const [dragOverId, setDragOverId] = useState(null);
    const [isReordering, setIsReordering] = useState(false);

    const canReorder = Boolean(reorderResource);

    const loadItems = () =>
        apiGet(endpoint)
            .then((payload) => setItems(payload.data))
            .catch((error) => toast.error(error.message));

    useEffect(() => {
        loadItems();
    }, [endpoint]);

    const openCreateDialog = () => {
        setEditingItem(null);
        setValues(emptyValues);
        setIsDialogOpen(true);
    };

    const openEditDialog = (item) => {
        setEditingItem(item);
        setValues(Object.fromEntries(fields.map((field) => [field.name, item[field.name] ?? emptyValues[field.name]])));
        setIsDialogOpen(true);
    };

    const normalizeValues = () => {
        const normalized = Object.fromEntries(
            fields.map((field) => [field.name, field.type === 'number' ? Number(values[field.name]) : values[field.name]])
        );

        if (!('sort_order' in normalized) && 'sort_order' in emptyValues) {
            normalized.sort_order = editingItem ? Number(editingItem.sort_order ?? 0) : (items?.length ?? 0) + 1;
        }

        return normalized;
    };

    const saveItem = async (event) => {
        event.preventDefault();
        setIsSaving(true);

        try {
            if (editingItem) {
                await apiPut(`${endpoint}/${editingItem.id}`, normalizeValues());
            } else {
                await apiPost(endpoint, normalizeValues());
            }

            toast.success(editingItem ? 'Cambios guardados.' : `${itemLabel} creado.`);
            setIsDialogOpen(false);
            await loadItems();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    const confirmDelete = async () => {
        try {
            await apiDelete(`${endpoint}/${itemToDelete.id}`);
            toast.success(`${itemLabel} eliminado.`);
            setItemToDelete(null);
            await loadItems();
        } catch (error) {
            toast.error(error.message);
            setItemToDelete(null);
        }
    };

    const persistOrder = async (nextItems, previousItems) => {
        setItems(nextItems);
        setIsReordering(true);

        try {
            await apiPost('/api/v1/admin/reorder', {
                resource: reorderResource,
                ids: nextItems.map((item) => item.id),
            });
            toast.success('Orden actualizado.');
        } catch (error) {
            setItems(previousItems);
            toast.error(error.message);
        } finally {
            setIsReordering(false);
        }
    };

    const moveItemByIds = (sourceId, targetId) => {
        if (!items || sourceId === null || targetId === null || sourceId === targetId) {
            return;
        }

        const fromIndex = items.findIndex((item) => item.id === sourceId);
        const toIndex = items.findIndex((item) => item.id === targetId);

        if (fromIndex === -1 || toIndex === -1) {
            return;
        }

        const previousItems = items;
        const nextItems = [...items];
        const [moved] = nextItems.splice(fromIndex, 1);
        nextItems.splice(toIndex, 0, moved);

        persistOrder(nextItems, previousItems);
    };

    const moveItemByOffset = (index, offset) => {
        if (!items) {
            return;
        }

        const targetIndex = index + offset;

        if (targetIndex < 0 || targetIndex >= items.length) {
            return;
        }

        const previousItems = items;
        const nextItems = [...items];
        const [moved] = nextItems.splice(index, 1);
        nextItems.splice(targetIndex, 0, moved);

        persistOrder(nextItems, previousItems);
    };

    const totalColumns = columns.length + (canReorder ? 2 : 1);

    return (
        <Card className="min-w-0">
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="grid gap-1.5">
                    <CardTitle>{title}</CardTitle>
                    {description && <CardDescription>{description}</CardDescription>}
                    {canReorder && items && items.length > 1 && (
                        <span className="text-muted-foreground text-xs">
                            Arrastra las filas para cambiar el orden en la web.
                        </span>
                    )}
                </div>
                <Button onClick={openCreateDialog} className="w-full sm:w-auto">
                    <Plus />
                    Nuevo
                </Button>
            </CardHeader>
            <CardContent>
                {items === null ? (
                    <div className="grid gap-2">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    {canReorder && <TableHead className="w-16" aria-label="Ordenar" />}
                                    {columns.map((column) => (
                                        <TableHead key={column.header}>{column.header}</TableHead>
                                    ))}
                                    <TableHead className="w-[110px] text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {items.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={totalColumns} className="text-muted-foreground h-20 text-center">
                                            Aún no hay elementos.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {items.map((item, index) => {
                                    const isDragging = draggedId === item.id;
                                    const isDragOver = dragOverId === item.id && draggedId !== item.id;

                                    return (
                                        <TableRow
                                            key={item.id}
                                            draggable={canReorder && !isReordering}
                                            onDragStart={(event) => {
                                                setDraggedId(item.id);
                                                event.dataTransfer.effectAllowed = 'move';
                                                event.dataTransfer.setData('text/plain', String(item.id));
                                            }}
                                            onDragOver={(event) => {
                                                if (!canReorder) {
                                                    return;
                                                }
                                                event.preventDefault();
                                                event.dataTransfer.dropEffect = 'move';
                                                if (dragOverId !== item.id) {
                                                    setDragOverId(item.id);
                                                }
                                            }}
                                            onDragLeave={() => {
                                                if (dragOverId === item.id) {
                                                    setDragOverId(null);
                                                }
                                            }}
                                            onDrop={(event) => {
                                                event.preventDefault();
                                                moveItemByIds(draggedId, item.id);
                                                setDraggedId(null);
                                                setDragOverId(null);
                                            }}
                                            onDragEnd={() => {
                                                setDraggedId(null);
                                                setDragOverId(null);
                                            }}
                                            className={`transition-opacity ${
                                                isDragging ? 'opacity-40' : ''
                                            } ${isDragOver ? 'border-t-primary border-t-2' : ''}`}
                                        >
                                            {canReorder && (
                                                <TableCell className="w-16 pr-0">
                                                    <div className="flex items-center gap-0.5">
                                                        <span
                                                            className="text-muted-foreground hover:text-foreground cursor-grab p-1 active:cursor-grabbing"
                                                            title="Arrastra para reordenar"
                                                            aria-hidden="true"
                                                        >
                                                            <GripVertical className="size-4" />
                                                        </span>
                                                        <div className="flex flex-col sm:hidden">
                                                            <button
                                                                type="button"
                                                                disabled={index === 0 || isReordering}
                                                                aria-label="Subir posición"
                                                                onClick={() => moveItemByOffset(index, -1)}
                                                                className="text-muted-foreground hover:text-foreground disabled:opacity-25"
                                                            >
                                                                <ArrowUp className="size-3.5" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                disabled={index === items.length - 1 || isReordering}
                                                                aria-label="Bajar posición"
                                                                onClick={() => moveItemByOffset(index, 1)}
                                                                className="text-muted-foreground hover:text-foreground disabled:opacity-25"
                                                            >
                                                                <ArrowDown className="size-3.5" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                            )}
                                            {columns.map((column) => (
                                                <TableCell key={column.header}>{column.render(item)}</TableCell>
                                            ))}
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label="Editar"
                                                        onClick={() => openEditDialog(item)}
                                                    >
                                                        <Pencil />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label="Eliminar"
                                                        onClick={() => setItemToDelete(item)}
                                                    >
                                                        <Trash2 />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </CardContent>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className={`max-h-[90vh] overflow-y-auto ${fields.length > 4 ? 'sm:max-w-2xl' : 'sm:max-w-lg'}`}>
                    <form onSubmit={saveItem} className="grid gap-5">
                        <DialogHeader>
                            <DialogTitle>{editingItem ? `Editar ${itemLabel.toLowerCase()}` : `Nuevo ${itemLabel.toLowerCase()}`}</DialogTitle>
                            <DialogDescription>Los cambios se reflejan en la landing al guardar.</DialogDescription>
                        </DialogHeader>
                        <div className={fields.length > 4 ? 'grid grid-cols-1 gap-4 sm:grid-cols-2' : 'grid gap-4'}>
                            {fields.map((field) => {
                                const spanClass = field.fullWidth || field.type === 'textarea' ? 'sm:col-span-2' : '';

                                if (field.type === 'switch') {
                                    return (
                                        <div
                                            key={field.name}
                                            className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 ${spanClass}`}
                                        >
                                            <label
                                                htmlFor={`field-${field.name}`}
                                                className="cursor-pointer text-sm leading-none font-medium"
                                            >
                                                {field.label}
                                            </label>
                                            <FieldControl
                                                field={field}
                                                value={values[field.name]}
                                                onChange={(nextValue) =>
                                                    setValues((previous) => ({ ...previous, [field.name]: nextValue }))
                                                }
                                            />
                                        </div>
                                    );
                                }

                                return (
                                    <FormField
                                        key={field.name}
                                        id={`field-${field.name}`}
                                        label={field.label}
                                        hint={field.hint}
                                        className={spanClass}
                                    >
                                        <FieldControl
                                            field={field}
                                            value={values[field.name]}
                                            onChange={(nextValue) =>
                                                setValues((previous) => ({ ...previous, [field.name]: nextValue }))
                                            }
                                        />
                                    </FormField>
                                );
                            })}
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={isSaving}>
                                {isSaving && <LoaderCircle className="animate-spin" />}
                                Guardar
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={itemToDelete !== null} onOpenChange={(isOpen) => !isOpen && setItemToDelete(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Eliminar {itemLabel.toLowerCase()}</DialogTitle>
                        <DialogDescription>Esta acción no se puede deshacer.</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setItemToDelete(null)}>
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
