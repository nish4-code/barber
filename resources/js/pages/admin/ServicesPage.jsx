import { Badge } from '@/components/ui/badge';
import { CollectionEditor } from '@/components/admin/CollectionEditor';
import { formatMoney } from '@/lib/format';

const iconOptions = [
    { value: 'scissors', label: 'Tijeras' },
    { value: 'contrast', label: 'Degradado' },
    { value: 'circle-dashed', label: 'Barba' },
    { value: 'sparkle', label: 'Destacado' },
    { value: 'flower', label: 'Flor' },
    { value: 'heart', label: 'Corazón' },
    { value: 'droplets', label: 'Gotas' },
    { value: 'brush', label: 'Brocha' },
];

const currencyOptions = [
    { value: 'S/', label: 'Soles (S/)' },
    { value: '$', label: 'Dólares ($)' },
    { value: '€', label: 'Euros (€)' },
];

const serviceFields = [
    { name: 'name', label: 'Nombre', type: 'text' },
    { name: 'sort_order', label: 'Posición en la web', type: 'number', hint: 'Número menor aparece primero (ej. 1, 2, 3).' },
    { name: 'detail', label: 'Descripción corta', type: 'text', fullWidth: true },
    { name: 'duration_minutes', label: 'Duración (minutos)', type: 'number' },
    { name: 'price', label: 'Precio', type: 'number', step: '0.01' },
    { name: 'currency_symbol', label: 'Moneda', type: 'select', options: currencyOptions },
    { name: 'icon', label: 'Ícono', type: 'select', options: iconOptions },
    { name: 'is_featured', label: 'Destacado como favorito', type: 'switch' },
    { name: 'is_active', label: 'Visible en la landing', type: 'switch' },
];

const serviceColumns = [
    {
        header: 'Servicio',
        render: (service) => (
            <div className="grid gap-0.5">
                <span className="font-medium">{service.name}</span>
                <span className="text-muted-foreground text-xs">{service.detail}</span>
            </div>
        ),
    },
    { header: 'Duración', render: (service) => `${service.duration_minutes} min` },
    { header: 'Precio', render: (service) => formatMoney(service.price, service.currency_symbol) },
    {
        header: 'Estado',
        render: (service) => (
            <div className="flex gap-1.5">
                <Badge variant={service.is_active ? 'default' : 'secondary'}>
                    {service.is_active ? 'Activo' : 'Oculto'}
                </Badge>
                {service.is_featured && <Badge variant="outline">Favorito</Badge>}
            </div>
        ),
    },
];

const emptyService = {
    name: '',
    detail: '',
    duration_minutes: 45,
    price: 0,
    currency_symbol: 'S/',
    icon: 'scissors',
    sort_order: 0,
    is_featured: false,
    is_active: true,
};

export function ServicesPage() {
    return (
        <CollectionEditor
            title="Servicios"
            description="Precios, duraciones y orden de la carta de servicios."
            endpoint="/api/v1/admin/services"
            itemLabel="Servicio"
            fields={serviceFields}
            columns={serviceColumns}
            emptyValues={emptyService}
        />
    );
}
