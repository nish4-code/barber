import { useCallback, useState } from 'react';
import { ArrowUpRight, AtSign, CalendarCheck, Clock, Mail, MapPin, Menu, Phone, Sparkles, X } from 'lucide-react';
import { BookingSection } from '../components/BookingSection';
import { ServiceIcon } from '../components/ServiceIcon';

export function BentoLandingPage({ config }) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [selectedServiceId, setSelectedServiceId] = useState(config.services[0]?.id ?? null);

    const scrollToSection = useCallback((event, href) => {
        const target = document.querySelector(href);

        if (target) {
            event.preventDefault();
            setIsMenuOpen(false);
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, []);

    const handleSelectService = useCallback((serviceId) => {
        setSelectedServiceId(serviceId);
        document.querySelector('#reservar')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, []);

    const phoneHref = `tel:${config.phone.replace(/[^+0-9]/g, '')}`;

    return (
        <div className="min-h-screen bg-ink text-cream">
            <div className="sticky top-4 z-40 mx-auto max-w-[1280px] px-4 md:px-8">
                <header className="flex items-center justify-between gap-4 rounded-full border border-cream/12 bg-surface/90 px-5 py-3 shadow-sm backdrop-blur-md">
                    <a
                        href="#inicio"
                        onClick={(event) => scrollToSection(event, '#inicio')}
                        className="flex items-center gap-2 font-display text-[17px] font-bold tracking-[-0.02em] text-cream no-underline"
                    >
                        <span className="flex size-7 items-center justify-center rounded-full bg-copper text-on-accent">
                            <Sparkles className="size-3.5" aria-hidden="true" />
                        </span>
                        <span>
                            {config.brandTop} <span className="text-copper">{config.brandBottom}</span>
                        </span>
                    </a>

                    <nav className="hidden items-center gap-1 md:flex">
                        {config.navLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(event) => scrollToSection(event, link.href)}
                                className="rounded-full px-4 py-2 font-sans text-[13px] font-medium text-paper no-underline transition-colors hover:bg-ink-deep hover:text-cream"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>

                    <div className="flex items-center gap-2">
                        <a
                            href="#reservar"
                            onClick={(event) => scrollToSection(event, '#reservar')}
                            className="hidden items-center gap-1.5 rounded-full bg-copper px-5 py-2.5 font-sans text-[13px] font-semibold text-on-accent no-underline transition-colors hover:bg-copper-hover sm:inline-flex"
                        >
                            Reservar
                            <ArrowUpRight className="size-4" aria-hidden="true" />
                        </a>
                        <button
                            type="button"
                            onClick={() => setIsMenuOpen((previous) => !previous)}
                            aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                            aria-expanded={isMenuOpen}
                            className="flex size-9 items-center justify-center rounded-full border border-cream/15 text-cream md:hidden"
                        >
                            {isMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
                        </button>
                    </div>
                </header>

                {isMenuOpen && (
                    <nav className="mt-2 grid gap-1 rounded-3xl border border-cream/12 bg-surface p-3 shadow-lg md:hidden">
                        {config.navLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(event) => scrollToSection(event, link.href)}
                                className="rounded-2xl px-4 py-3 font-sans text-[14px] font-medium text-cream no-underline hover:bg-ink-deep"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>
                )}
            </div>

            <main id="inicio" className="mx-auto grid max-w-[1280px] gap-6 px-4 pt-8 pb-20 md:px-8">
                <section className="grid gap-4 lg:grid-cols-12">
                    <div className="flex flex-col justify-between gap-8 rounded-3xl border border-cream/10 bg-surface p-8 md:p-10 lg:col-span-7">
                        <div>
                            <span className="inline-flex items-center gap-2 rounded-full bg-ink-deep px-3.5 py-1.5 font-sans text-[12px] font-medium text-copper">
                                <CalendarCheck className="size-3.5" aria-hidden="true" />
                                {config.city} · {config.since}
                            </span>
                            <h1 className="mt-6 font-display text-[clamp(38px,5.5vw,66px)] leading-[1.02] font-bold tracking-[-0.03em] text-cream">
                                Tu cita perfecta, organizada al detalle.
                            </h1>
                            <p className="mt-5 max-w-[520px] font-sans text-[15px] leading-[1.75] text-paper">
                                {config.intro}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <a
                                href="#reservar"
                                onClick={(event) => scrollToSection(event, '#reservar')}
                                className="inline-flex items-center gap-2 rounded-full bg-copper px-7 py-3.5 font-sans text-[14px] font-semibold text-on-accent no-underline transition-colors hover:bg-copper-hover"
                            >
                                Reservar turno ahora
                                <ArrowUpRight className="size-4" aria-hidden="true" />
                            </a>
                            <a
                                href="#servicios"
                                onClick={(event) => scrollToSection(event, '#servicios')}
                                className="inline-flex items-center gap-2 rounded-full border border-cream/15 bg-ink px-6 py-3.5 font-sans text-[14px] font-medium text-cream no-underline transition-colors hover:border-copper"
                            >
                                Ver precios
                            </a>
                        </div>
                    </div>

                    <div className="grid gap-4 lg:col-span-5">
                        <div className="aspect-[16/11] overflow-hidden rounded-3xl border border-cream/10 bg-surface lg:aspect-auto lg:h-[300px]">
                            <img
                                src={config.images.hero}
                                alt={config.brandFull}
                                className="h-full w-full object-cover"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="rounded-3xl border border-cream/10 bg-surface p-5">
                                <Clock className="size-5 text-copper" aria-hidden="true" />
                                <p className="mt-3 font-sans text-[12px] text-stone-muted">Horarios</p>
                                <p className="mt-1 font-display text-[15px] font-semibold text-cream">{config.hours}</p>
                            </div>
                            <div className="rounded-3xl border border-cream/10 bg-copper p-5 text-on-accent">
                                <MapPin className="size-5" aria-hidden="true" />
                                <p className="mt-3 font-sans text-[12px] opacity-85">Ubicación</p>
                                <p className="mt-1 font-display text-[15px] font-semibold">{config.addressShort}</p>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="servicios" className="pt-10">
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h2 className="font-display text-[clamp(30px,4vw,44px)] font-bold tracking-[-0.03em] text-cream">
                                Servicios y tarifas
                            </h2>
                            <p className="mt-1 font-sans text-[14px] text-paper">
                                Haz clic en cualquier tarjeta para preseleccionar tu servicio.
                            </p>
                        </div>
                        <span className="rounded-full border border-cream/12 bg-surface px-4 py-1.5 font-sans text-[12px] font-medium text-paper">
                            {config.services.length} servicios disponibles
                        </span>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {config.services.map((service) => (
                            <button
                                key={service.id}
                                type="button"
                                onClick={() => handleSelectService(service.id)}
                                className="group flex flex-col justify-between gap-6 rounded-3xl border border-cream/10 bg-surface p-6 text-left transition-colors hover:border-copper"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="flex size-10 items-center justify-center rounded-2xl bg-ink-deep text-copper">
                                            <ServiceIcon name={service.icon} className="size-5" />
                                        </span>
                                        <span className="rounded-full bg-ink-deep px-3 py-1 font-display text-[15px] font-bold text-cream">
                                            {service.price}
                                        </span>
                                    </div>
                                    <h3 className="mt-5 font-display text-[20px] font-bold tracking-[-0.01em] text-cream">
                                        {service.name}
                                    </h3>
                                    <p className="mt-2 font-sans text-[13px] leading-[1.7] text-paper">
                                        {service.detail}
                                    </p>
                                </div>

                                <div className="flex items-center justify-between border-t border-cream/10 pt-4 font-sans text-[12px] text-stone-muted">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Clock className="size-3.5 text-copper" aria-hidden="true" />
                                        {service.duration}
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-semibold text-copper">
                                        Elegir
                                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>
                </section>

                <section id="ambiente" className="grid gap-4 pt-10 lg:grid-cols-12">
                    <div className="overflow-hidden rounded-3xl border border-cream/10 bg-surface lg:col-span-5">
                        <img
                            src={config.images.ambience}
                            alt="Ambiente del estudio"
                            className="h-full min-h-[280px] w-full object-cover"
                        />
                    </div>
                    <div className="grid gap-4 lg:col-span-7">
                        <div className="rounded-3xl border border-cream/10 bg-surface p-8">
                            <h2 className="font-display text-[30px] font-bold tracking-[-0.02em] text-cream">
                                Pensado para tu comodidad
                            </h2>
                            <p className="mt-3 font-sans text-[15px] leading-[1.8] text-paper">{config.ambience}</p>
                            {config.ambiencePoints.length > 0 && (
                                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                                    {config.ambiencePoints.map((point) => (
                                        <div key={point.title} className="rounded-2xl bg-ink-deep/80 p-4">
                                            <p className="font-display text-[15px] font-semibold text-cream">
                                                {point.title}
                                            </p>
                                            <p className="mt-1 font-sans text-[12px] leading-[1.6] text-paper">
                                                {point.subtitle}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div id="casa" className="grid gap-4 sm:grid-cols-2">
                            <div className="overflow-hidden rounded-3xl border border-cream/10 bg-surface">
                                <img
                                    src={config.images.space}
                                    alt="Nuestro espacio"
                                    className="h-[220px] w-full object-cover"
                                />
                            </div>
                            <div className="flex flex-col justify-between rounded-3xl border border-cream/10 bg-surface p-6">
                                <p className="font-sans text-[14px] leading-[1.75] text-paper">{config.space}</p>
                                <div className="mt-4 grid gap-1.5 border-t border-cream/10 pt-4 font-sans text-[12px] text-stone-muted">
                                    {config.addressLines.map((line) => (
                                        <span key={line}>{line}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="reservar" className="rounded-3xl border border-cream/10 bg-surface p-6 md:p-10">
                    <div className="mb-8">
                        <h2 className="font-display text-[clamp(30px,4vw,44px)] font-bold tracking-[-0.03em] text-cream">
                            Agenda tu cita en segundos
                        </h2>
                        <p className="mt-1 font-sans text-[14px] text-paper">
                            Confirmación inmediata y sin llamadas.
                        </p>
                    </div>
                    <BookingSection
                        config={config}
                        design="bento"
                        selectedServiceId={selectedServiceId}
                        onChooseService={setSelectedServiceId}
                    />
                </section>

                <footer className="grid gap-4 pt-6 md:grid-cols-3">
                    <div className="rounded-3xl border border-cream/10 bg-surface p-6">
                        <p className="font-display text-[20px] font-bold text-cream">
                            {config.brandTop} <span className="text-copper">{config.brandBottom}</span>
                        </p>
                        <p className="mt-2 font-sans text-[13px] text-paper">{config.category}</p>
                        <p className="mt-6 font-sans text-[11px] text-stone-muted">
                            © {config.brandFull} {config.year}
                        </p>
                    </div>
                    <div className="grid gap-3 rounded-3xl border border-cream/10 bg-surface p-6 font-sans text-[13px] text-paper">
                        <a href={`mailto:${config.email}`} className="flex items-center gap-2.5 no-underline hover:text-copper">
                            <Mail className="size-4 text-copper" aria-hidden="true" />
                            {config.email}
                        </a>
                        <a href={phoneHref} className="flex items-center gap-2.5 no-underline hover:text-copper">
                            <Phone className="size-4 text-copper" aria-hidden="true" />
                            {config.phone}
                        </a>
                        <span className="flex items-center gap-2.5">
                            <AtSign className="size-4 text-copper" aria-hidden="true" />
                            {config.instagram}
                        </span>
                    </div>
                    <div className="grid gap-3 rounded-3xl border border-cream/10 bg-surface p-6 font-sans text-[13px] text-paper">
                        <span className="flex items-start gap-2.5">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-copper" aria-hidden="true" />
                            <span>
                                {config.addressLines.map((line) => (
                                    <span key={line} className="block">{line}</span>
                                ))}
                            </span>
                        </span>
                        <span className="flex items-start gap-2.5">
                            <Clock className="mt-0.5 size-4 shrink-0 text-copper" aria-hidden="true" />
                            <span>
                                {config.hoursLines.map((line) => (
                                    <span key={line} className="block">{line}</span>
                                ))}
                            </span>
                        </span>
                    </div>
                </footer>
            </main>
        </div>
    );
}
