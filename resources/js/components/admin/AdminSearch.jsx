import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarDays, LoaderCircle, Scissors, Search, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { apiGet } from '@/lib/api';
import { bookingStatusLabels, formatDateTime, formatMoney } from '@/lib/format';

export function AdminSearch({ sections, onNavigate }) {
    const [query, setQuery] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState({ bookings: [], services: [] });
    const containerRef = useRef(null);
    const inputRef = useRef(null);

    const trimmedQuery = query.trim();
    const matchingSections = trimmedQuery
        ? sections.filter((section) => section.label.toLowerCase().includes(trimmedQuery.toLowerCase()))
        : [];

    useEffect(() => {
        const handleKeyDown = (event) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                inputRef.current?.focus();
                setIsOpen(true);
            }

            if (event.key === 'Escape') {
                setIsOpen(false);
                inputRef.current?.blur();
            }
        };

        const handlePointerDown = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        document.addEventListener('pointerdown', handlePointerDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('pointerdown', handlePointerDown);
        };
    }, []);

    useEffect(() => {
        if (!trimmedQuery) {
            setResults({ bookings: [], services: [] });
            setIsLoading(false);
            return undefined;
        }

        let isCancelled = false;
        setIsLoading(true);

        const timeoutId = setTimeout(() => {
            apiGet(`/api/v1/admin/search?q=${encodeURIComponent(trimmedQuery)}`)
                .then((payload) => {
                    if (!isCancelled) {
                        setResults(payload.data);
                    }
                })
                .catch(() => {
                    if (!isCancelled) {
                        setResults({ bookings: [], services: [] });
                    }
                })
                .finally(() => {
                    if (!isCancelled) {
                        setIsLoading(false);
                    }
                });
        }, 250);

        return () => {
            isCancelled = true;
            clearTimeout(timeoutId);
        };
    }, [trimmedQuery]);

    const selectTarget = (sectionId) => {
        onNavigate(sectionId);
        setIsOpen(false);
        setQuery('');
    };

    const hasAnyResults =
        matchingSections.length > 0 || results.bookings.length > 0 || results.services.length > 0;

    return (
        <div ref={containerRef} className="relative w-full max-w-xs md:max-w-sm">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
                ref={inputRef}
                type="search"
                value={query}
                placeholder="Buscar reservas, servicios... (Ctrl+K)"
                aria-label="Buscar en el panel"
                onFocus={() => setIsOpen(true)}
                onChange={(event) => {
                    setQuery(event.target.value);
                    setIsOpen(true);
                }}
                className="h-9 pr-8 pl-9 text-sm"
            />
            {query && (
                <button
                    type="button"
                    aria-label="Limpiar búsqueda"
                    onClick={() => {
                        setQuery('');
                        setResults({ bookings: [], services: [] });
                        inputRef.current?.focus();
                    }}
                    className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0"
                >
                    <X className="size-3.5" />
                </button>
            )}

            {isOpen && trimmedQuery !== '' && (
                <div className="bg-popover text-popover-foreground absolute inset-x-0 top-full z-50 mt-2 max-h-96 overflow-y-auto rounded-lg border p-2 shadow-lg">
                    {isLoading && (
                        <div className="text-muted-foreground flex items-center gap-2 px-3 py-4 text-xs">
                            <LoaderCircle className="size-3.5 animate-spin" />
                            <span>Buscando...</span>
                        </div>
                    )}

                    {!isLoading && !hasAnyResults && (
                        <p className="text-muted-foreground px-3 py-4 text-center text-xs">
                            Sin resultados para "{trimmedQuery}".
                        </p>
                    )}

                    {matchingSections.length > 0 && (
                        <div className="mb-2">
                            <span className="text-muted-foreground block px-2 py-1 text-[11px] font-medium">
                                Secciones
                            </span>
                            {matchingSections.map((section) => (
                                <button
                                    key={section.id}
                                    type="button"
                                    onClick={() => selectTarget(section.id)}
                                    className="hover:bg-accent flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-2 text-left text-sm"
                                >
                                    <span className="flex items-center gap-2">
                                        <section.icon className="text-muted-foreground size-4" />
                                        <span>{section.label}</span>
                                    </span>
                                    <ArrowRight className="text-muted-foreground size-3.5" />
                                </button>
                            ))}
                        </div>
                    )}

                    {results.bookings.length > 0 && (
                        <div className="mb-2">
                            <span className="text-muted-foreground block px-2 py-1 text-[11px] font-medium">
                                Reservas
                            </span>
                            {results.bookings.map((booking) => (
                                <button
                                    key={booking.id}
                                    type="button"
                                    onClick={() => selectTarget('bookings')}
                                    className="hover:bg-accent flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-2 text-left"
                                >
                                    <div className="flex min-w-0 items-center gap-2">
                                        <CalendarDays className="text-primary size-4 shrink-0" />
                                        <div className="min-w-0">
                                            <span className="block truncate text-sm font-medium">
                                                {booking.customer_name}
                                            </span>
                                            <span className="text-muted-foreground block truncate text-xs">
                                                {booking.service_name} · {formatDateTime(booking.starts_at)}
                                            </span>
                                        </div>
                                    </div>
                                    <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                                        {bookingStatusLabels[booking.status]}
                                    </Badge>
                                </button>
                            ))}
                        </div>
                    )}

                    {results.services.length > 0 && (
                        <div>
                            <span className="text-muted-foreground block px-2 py-1 text-[11px] font-medium">
                                Servicios
                            </span>
                            {results.services.map((service) => (
                                <button
                                    key={service.id}
                                    type="button"
                                    onClick={() => selectTarget('services')}
                                    className="hover:bg-accent flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-2 text-left"
                                >
                                    <div className="flex min-w-0 items-center gap-2">
                                        <Scissors className="text-primary size-4 shrink-0" />
                                        <div className="min-w-0">
                                            <span className="block truncate text-sm font-medium">
                                                {service.name}
                                            </span>
                                            <span className="text-muted-foreground block truncate text-xs">
                                                {service.duration_minutes} min
                                            </span>
                                        </div>
                                    </div>
                                    <span className="shrink-0 text-xs font-medium tabular-nums">
                                        {formatMoney(service.price, service.currency_symbol)}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
