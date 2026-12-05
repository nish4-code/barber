import { useEffect, useState } from 'react';
import { LoaderCircle, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { CollectionEditor } from '@/components/admin/CollectionEditor';
import { FormField } from '@/components/admin/FormField';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import { apiGet, apiPut } from '@/lib/api';

const settingsSections = {
    brand: [
        { name: 'brand_top', label: 'Marca (línea superior)' },
        { name: 'brand_bottom', label: 'Marca (línea inferior)' },
        { name: 'brand_full', label: 'Nombre completo' },
        {
            name: 'design',
            label: 'Diseño de la landing',
            type: 'select',
            options: [
                { value: 'barber', label: 'Barbería' },
                { value: 'salon', label: 'Salón de belleza' },
            ],
        },
        { name: 'category', label: 'Categoría' },
        { name: 'city', label: 'Ciudad' },
        { name: 'since_label', label: 'Texto de fundación' },
        { name: 'meta_title', label: 'Título de la página (SEO)' },
        { name: 'meta_description', label: 'Descripción de la página (SEO)' },
        { name: 'copyright_year', label: 'Año del copyright' },
    ],
    texts: [
        { name: 'intro', label: 'Texto de introducción', multiline: true },
        { name: 'ambience', label: 'Texto del ambiente', multiline: true },
        { name: 'space', label: 'Texto de la casa', multiline: true },
    ],
    contact: [
        { name: 'hours_short', label: 'Horario corto (barra superior)' },
        { name: 'hours_line_one', label: 'Horario línea 1' },
        { name: 'hours_line_two', label: 'Horario línea 2' },
        { name: 'address_short', label: 'Dirección corta' },
        { name: 'address_line_one', label: 'Dirección línea 1' },
        { name: 'address_line_two', label: 'Dirección línea 2' },
        { name: 'phone', label: 'Teléfono' },
        { name: 'email', label: 'Correo' },
        { name: 'instagram', label: 'Instagram' },
        { name: 'slot_interval_minutes', label: 'Intervalo entre citas (minutos)', type: 'number' },
    ],
    loyalty: [
        { name: 'loyalty_visits_threshold', label: 'Visitas completadas para ser Cliente frecuente', type: 'number' },
        { name: 'loyalty_discount_percent', label: 'Descuento automático para frecuentes y VIP (%)', type: 'number' },
    ],
};

const defaultDesignImages = {
    barber: {
        hero_image_path: '/images/hero-barber.jpg',
        ambience_image_path: '/images/ambience-detail.jpg',
        space_image_path: '/images/space-interior.jpg',
    },
    salon: {
        hero_image_path: '/images/salon-hero.jpg',
        ambience_image_path: '/images/salon-ambience.jpg',
        space_image_path: '/images/salon-space.jpg',
    },
};

const imageFields = [
    { name: 'hero_image_path', label: 'Imagen principal' },
    { name: 'ambience_image_path', label: 'Imagen del ambiente' },
    { name: 'space_image_path', label: 'Imagen de la casa' },
];

const ambienceFields = [
    { name: 'title', label: 'Título', type: 'text' },
    { name: 'subtitle', label: 'Subtítulo', type: 'text' },
];

const navLinkFields = [
    { name: 'label', label: 'Texto', type: 'text' },
    { name: 'href', label: 'Destino (ancla o URL)', type: 'text' },
    { name: 'is_active', label: 'Visible', type: 'switch' },
];

const testimonialFields = [
    { name: 'quote', label: 'Cita', type: 'textarea' },
    { name: 'author_label', label: 'Autor', type: 'text' },
    { name: 'is_active', label: 'Visible', type: 'switch' },
];

const portfolioFields = [
    { name: 'title', label: 'Título del trabajo', type: 'text' },
    { name: 'category', label: 'Categoría', type: 'text' },
    { name: 'image_path', label: 'Fotografía', type: 'image', fullWidth: true },
    { name: 'is_active', label: 'Visible', type: 'switch' },
];

function SettingsFields({ fields, values, onChange }) {
    return (
        <div className="grid gap-4 md:grid-cols-2">
            {fields.map((field) => (
                <FormField
                    key={field.name}
                    id={`setting-${field.name}`}
                    label={field.label}
                    className={field.multiline ? 'md:col-span-2' : ''}
                >
                    {field.multiline ? (
                        <Textarea
                            id={`setting-${field.name}`}
                            rows={4}
                            value={values[field.name]}
                            onChange={(event) => onChange(field.name, event.target.value)}
                        />
                    ) : field.type === 'select' ? (
                        <Select value={values[field.name]} onValueChange={(value) => onChange(field.name, value)}>
                            <SelectTrigger id={`setting-${field.name}`} className="w-full">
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
                    ) : (
                        <Input
                            id={`setting-${field.name}`}
                            type={field.type === 'number' ? 'number' : 'text'}
                            value={values[field.name]}
                            onChange={(event) => onChange(field.name, event.target.value)}
                        />
                    )}
                </FormField>
            ))}
        </div>
    );
}

function LandingSettingsCard() {
    const [settings, setSettings] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        apiGet('/api/v1/admin/settings')
            .then((payload) => setSettings(payload.data))
            .catch((error) => toast.error(error.message));
    }, []);

    const updateSetting = (name, value) =>
        setSettings((previous) => {
            const next = { ...previous, [name]: value };

            if (name === 'design' && defaultDesignImages[value]) {
                const targetDefaults = defaultDesignImages[value];

                for (const field of imageFields) {
                    const knownDefaults = Object.values(defaultDesignImages).map((set) => set[field.name]);
                    if (!previous[field.name] || knownDefaults.includes(previous[field.name])) {
                        next[field.name] = targetDefaults[field.name];
                    }
                }
            }

            return next;
        });

    const saveSettings = async () => {
        setIsSaving(true);

        try {
            const payload = await apiPut('/api/v1/admin/settings', {
                ...settings,
                slot_interval_minutes: Number(settings.slot_interval_minutes),
                loyalty_visits_threshold: Number(settings.loyalty_visits_threshold ?? 5),
                loyalty_discount_percent: Number(settings.loyalty_discount_percent ?? 10),
            });
            setSettings(payload.data);
            toast.success('Contenido guardado.');
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Card className="min-w-0">
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="grid gap-1.5">
                    <CardTitle>Información general</CardTitle>
                    <CardDescription>Textos, contacto e imágenes que se muestran en la landing.</CardDescription>
                </div>
                <Button onClick={saveSettings} disabled={isSaving || settings === null} className="w-full sm:w-auto">
                    {isSaving ? <LoaderCircle className="animate-spin" /> : <Save />}
                    Guardar
                </Button>
            </CardHeader>
            <CardContent className="min-w-0">
                {settings === null ? (
                    <div className="grid gap-3">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                ) : (
                    <Tabs defaultValue="brand" className="min-w-0">
                        <div className="mb-4 max-w-full overflow-x-auto">
                            <TabsList className="inline-flex h-auto w-max min-w-full sm:w-auto">
                                <TabsTrigger value="brand">Marca</TabsTrigger>
                                <TabsTrigger value="texts">Textos</TabsTrigger>
                                <TabsTrigger value="contact">Contacto y horarios</TabsTrigger>
                                <TabsTrigger value="loyalty">Fidelización</TabsTrigger>
                                <TabsTrigger value="images">Imágenes</TabsTrigger>
                            </TabsList>
                        </div>
                        <TabsContent value="brand">
                            <SettingsFields fields={settingsSections.brand} values={settings} onChange={updateSetting} />
                        </TabsContent>
                        <TabsContent value="texts">
                            <SettingsFields fields={settingsSections.texts} values={settings} onChange={updateSetting} />
                        </TabsContent>
                        <TabsContent value="contact">
                            <SettingsFields fields={settingsSections.contact} values={settings} onChange={updateSetting} />
                        </TabsContent>
                        <TabsContent value="loyalty">
                            <SettingsFields fields={settingsSections.loyalty} values={settings} onChange={updateSetting} />
                        </TabsContent>
                        <TabsContent value="images">
                            <div className="grid gap-6 md:grid-cols-3">
                                {imageFields.map((field) => (
                                    <ImageUploadField
                                        key={field.name}
                                        label={field.label}
                                        path={settings[field.name]}
                                        onUploaded={(path) => updateSetting(field.name, path)}
                                    />
                                ))}
                            </div>
                        </TabsContent>
                    </Tabs>
                )}
            </CardContent>
        </Card>
    );
}

export function ContentPage() {
    return (
        <div className="grid min-w-0 gap-6">
            <LandingSettingsCard />

            <Tabs defaultValue="portfolio" className="min-w-0">
                <div className="mb-4 max-w-full overflow-x-auto">
                    <TabsList className="inline-flex h-auto w-max min-w-full sm:w-auto">
                        <TabsTrigger value="portfolio">Trabajos y resultados</TabsTrigger>
                        <TabsTrigger value="ambience">Puntos del ambiente</TabsTrigger>
                        <TabsTrigger value="nav">Menú</TabsTrigger>
                        <TabsTrigger value="testimonials">Testimonios</TabsTrigger>
                    </TabsList>
                </div>
                <TabsContent value="portfolio">
                    <CollectionEditor
                        title="Trabajos y resultados"
                        description="Galería de resultados que aparece debajo de la introducción en la landing."
                        endpoint="/api/v1/admin/portfolio-items"
                        reorderResource="portfolio-items"
                        itemLabel="Trabajo"
                        fields={portfolioFields}
                        columns={[
                            {
                                header: 'Foto',
                                render: (item) => (
                                    <img
                                        src={item.image_path}
                                        alt={item.title}
                                        className="size-12 rounded-md border object-cover"
                                    />
                                ),
                            },
                            { header: 'Título', render: (item) => <span className="font-medium">{item.title}</span> },
                            { header: 'Categoría', render: (item) => item.category },
                            {
                                header: 'Estado',
                                render: (item) => (
                                    <Badge variant={item.is_active ? 'default' : 'secondary'}>
                                        {item.is_active ? 'Visible' : 'Oculto'}
                                    </Badge>
                                ),
                            },
                        ]}
                        emptyValues={{
                            title: '',
                            category: '',
                            image_path: '/images/barber-work-1.jpg',
                            sort_order: 0,
                            is_active: true,
                        }}
                    />
                </TabsContent>
                <TabsContent value="ambience">
                    <CollectionEditor
                        title="Puntos del ambiente"
                        description="Lista que aparece junto a la fotografía del ambiente."
                        endpoint="/api/v1/admin/ambience-points"
                        reorderResource="ambience-points"
                        itemLabel="Punto"
                        fields={ambienceFields}
                        columns={[
                            { header: 'Título', render: (point) => <span className="font-medium">{point.title}</span> },
                            { header: 'Subtítulo', render: (point) => point.subtitle },
                        ]}
                        emptyValues={{ title: '', subtitle: '', sort_order: 0 }}
                    />
                </TabsContent>
                <TabsContent value="nav">
                    <CollectionEditor
                        title="Enlaces del menú"
                        description="Navegación de la barra superior."
                        endpoint="/api/v1/admin/nav-links"
                        reorderResource="nav-links"
                        itemLabel="Enlace"
                        fields={navLinkFields}
                        columns={[
                            { header: 'Texto', render: (link) => <span className="font-medium">{link.label}</span> },
                            { header: 'Destino', render: (link) => link.href },
                            {
                                header: 'Estado',
                                render: (link) => (
                                    <Badge variant={link.is_active ? 'default' : 'secondary'}>
                                        {link.is_active ? 'Visible' : 'Oculto'}
                                    </Badge>
                                ),
                            },
                        ]}
                        emptyValues={{ label: '', href: '#', sort_order: 0, is_active: true }}
                    />
                </TabsContent>
                <TabsContent value="testimonials">
                    <CollectionEditor
                        title="Testimonios"
                        description="Se muestra el primero visible, según el orden."
                        endpoint="/api/v1/admin/testimonials"
                        reorderResource="testimonials"
                        itemLabel="Testimonio"
                        fields={testimonialFields}
                        columns={[
                            { header: 'Cita', render: (testimonial) => testimonial.quote },
                            { header: 'Autor', render: (testimonial) => testimonial.author_label },
                            {
                                header: 'Estado',
                                render: (testimonial) => (
                                    <Badge variant={testimonial.is_active ? 'default' : 'secondary'}>
                                        {testimonial.is_active ? 'Visible' : 'Oculto'}
                                    </Badge>
                                ),
                            },
                        ]}
                        emptyValues={{ quote: '', author_label: '', sort_order: 0, is_active: true }}
                    />
                </TabsContent>
            </Tabs>
        </div>
    );
}
