import { useCallback, useState } from 'react';
import { ArrowUpRight, AtSign, Clock, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { BookingSection } from '../components/BookingSection';
import { ServiceIcon } from '../components/ServiceIcon';

export function MinimalLandingPage({ config }) {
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
        <div className="min-h-screen text-cream">
            <header className="fixed inset-x-0 top-0 z-40 border-b border-cream/10 bg-ink/80 backdrop-blur-md">
                <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-4 md:px-8">
                    <a
                        href="#inicio"
                        onClick={(event) => scrollToSection(event, '#inicio')}
                        className="font-display text-[15px] font-medium tracking-[0.22em] text-cream uppercase no-underline"
                    >
                        {config.brandTop} <span className="text-copper">{config.brandBottom}</span>
                    </a>

                    <nav className="hidden items-center gap-8 md:flex">
                        {config.navLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(event) => scrollToSection(event, link.href)}
                                className="font-sans text-[11px] font-medium tracking-[0.18em] text-paper uppercase no-underline transition-colors hover:text-copper"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>

                    <div className="flex items-center gap-3">
                        <a
                            href="#reservar"
                            onClick={(event) => scrollToSection(event, '#reservar')}
                            className="hidden items-center gap-2 bg-copper px-5 py-2.5 font-sans text-[11px] font-medium tracking-[0.14em] text-on-accent uppercase no-underline transition-colors hover:bg-copper-hover sm:inline-flex"
                        >
                            Reservar
                            <ArrowUpRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                        </a>
                        <button
                            type="button"
                            onClick={() => setIsMenuOpen((previous) => !previous)}
                            aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                            aria-expanded={isMenuOpen}
                            className="flex size-9 items-center justify-center border border-cream/15 text-cream md:hidden"
                        >
                            {isMenuOpen ? (
                                <X className="size-4" strokeWidth={1.6} aria-hidden="true" />
                            ) : (
                                <Menu className="size-4" strokeWidth={1.6} aria-hidden="true" />
                            )}
                        </button>
                    </div>
                </div>

                {isMenuOpen && (
                    <nav className="grid gap-1 border-t border-cream/10 bg-surface px-4 py-4 md:hidden">
                        {config.navLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(event) => scrollToSection(event, link.href)}
                                className="px-2 py-3 font-sans text-[11px] font-medium tracking-[0.18em] text-cream uppercase no-underline"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>
                )}
            </header>

            <main id="inicio">
                <section className="mx-auto grid max-w-[1240px] gap-12 px-4 pt-28 pb-20 md:px-8 md:pt-40 md:pb-28 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
                    <div>
                        <span className="inline-flex items-center gap-3 font-sans text-[10px] font-medium tracking-[0.3em] text-copper uppercase">
                            <span className="h-px w-10 bg-copper/50" />
                            {config.category}
                        </span>

                        <h1 className="mt-8 font-display text-[clamp(52px,8vw,112px)] leading-[0.9] font-light tracking-[-0.03em] text-cream">
                            Menos ruido.
                            <br />
                            <span className="font-normal text-copper">Más tú.</span>
                        </h1>

                        <p className="mt-8 max-w-[430px] font-sans text-[16px] leading-[1.8] text-paper">
                            {config.intro}
                        </p>

                        <div className="mt-10 flex flex-wrap items-center gap-4">
                            <a
                                href="#reservar"
                                onClick={(event) => scrollToSection(event, '#reservar')}
                                className="inline-flex items-center gap-3 bg-copper px-7 py-4 font-sans text-[11px] font-medium tracking-[0.16em] text-on-accent uppercase no-underline transition-colors hover:bg-copper-hover"
                            >
                                Reservar cita
                                <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
                            </a>
                            <a
                                href="#servicios"
                                onClick={(event) => scrollToSection(event, '#servicios')}
                                className="font-sans text-[11px] font-medium tracking-[0.16em] text-cream uppercase no-underline underline-offset-4 hover:underline"
                            >
                                Ver servicios
                            </a>
                        </div>

                        <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-cream/10 pt-6 font-sans text-[10px] font-medium tracking-[0.2em] text-stone-muted uppercase">
                            <span>{config.since}</span>
                            <span className="size-1 rounded-full bg-copper/60" aria-hidden="true" />
                            <span>{config.city}</span>
                            <span className="size-1 rounded-full bg-copper/60" aria-hidden="true" />
                            <span>{config.hours}</span>
                        </div>
                    </div>

                    <div className="relative">
                        <div className="aspect-[4/5] overflow-hidden border border-cream/12 bg-surface">
                            <img
                                src={config.images.hero}
                                alt="Interior del estudio"
                                className="h-full w-full object-cover saturate-[0.9]"
                            />
                        </div>
                        <div className="absolute -bottom-5 -left-5 hidden border border-cream/12 bg-surface px-5 py-4 md:block">
                            <span className="font-sans text-[10px] font-medium tracking-[0.24em] text-copper uppercase">
                                {config.city}
                            </span>
                            <p className="mt-1 font-display text-[20px] leading-tight font-light text-cream">
                                Belleza sin prisa.
                            </p>
                        </div>
                    </div>
                </section>

                <section id="servicios" className="mx-auto max-w-[1240px] px-4 py-20 md:px-8 md:py-28">
                    <div className="flex flex-col gap-4 border-b border-cream/12 pb-8 md:flex-row md:items-end md:justify-between">
                        <div>
                            <span className="font-sans text-[10px] font-medium tracking-[0.3em] text-copper uppercase">
                                Servicios
                            </span>
                            <h2 className="mt-4 font-display text-[clamp(40px,5vw,68px)] leading-[0.95] font-light tracking-[-0.02em] text-cream">
                                Lo que hacemos
                                <span className="text-copper">.</span>
                            </h2>
                        </div>
                        <p className="max-w-[260px] font-sans text-[13px] leading-[1.7] text-paper">
                            Cada servicio incluye diagnóstico, ritual y acabado. Elige y reserva en menos de un minuto.
                        </p>
                    </div>

                    <div className="mt-2">
                        {config.services.map((service, index) => (
                            <button
                                key={service.id}
                                type="button"
                                onClick={() => handleSelectService(service.id)}
                                className="group grid w-full grid-cols-[32px_1fr_auto] items-center gap-4 border-0 border-b border-cream/12 bg-transparent py-6 text-left transition-colors hover:bg-surface/60 md:grid-cols-[48px_1fr_120px_auto] md:gap-6 md:px-3"
                            >
                                <span className="font-sans text-[11px] font-medium text-stone-muted">
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                                <span>
                                    <b className="flex flex-wrap items-center gap-2 font-display text-[20px] font-normal tracking-[-0.01em] text-cream md:text-[26px]">
                                        {service.name}
                                        {service.featured && (
                                            <i className="border border-copper/50 px-2 py-0.5 font-sans text-[9px] font-medium tracking-[0.18em] text-copper uppercase not-italic">
                                                Favorito
                                            </i>
                                        )}
                                    </b>
                                    <small className="mt-1.5 block font-sans text-[12px] text-paper">
                                        {service.detail}
                                    </small>
                                </span>
                                <span className="hidden items-center gap-2 font-sans text-[10px] font-medium tracking-[0.16em] text-stone-muted uppercase md:flex">
                                    <Clock className="size-3.5 text-copper" strokeWidth={1.6} aria-hidden="true" />
                                    {service.duration}
                                </span>
                                <strong className="flex items-center gap-3 font-display text-[20px] font-normal text-cream md:text-[24px]">
                                    {service.price}
                                    <ArrowUpRight
                                        className="size-4 text-copper transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                        strokeWidth={1.6}
                                        aria-hidden="true"
                                    />
                                </strong>
                            </button>
                        ))}
                    </div>
                </section>

                <section id="ambiente" className="mx-auto max-w-[1240px] px-4 py-20 md:px-8 md:py-28">
                    <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
                        <div className="aspect-[5/6] overflow-hidden border border-cream/12 bg-surface">
                            <img
                                src={config.images.ambience}
                                alt="Detalle del ambiente"
                                className="h-full w-full object-cover"
                            />
                        </div>
                        <div>
                            <span className="font-sans text-[10px] font-medium tracking-[0.3em] text-copper uppercase">
                                El espacio
                            </span>
                            <h2 className="mt-4 font-display text-[clamp(38px,5vw,64px)] leading-[0.95] font-light tracking-[-0.02em] text-cream">
                                Un lugar para
                                <br />
                                <span className="text-copper">volver a ti.</span>
                            </h2>
                            <p className="mt-6 max-w-[480px] font-sans text-[15px] leading-[1.9] text-paper">
                                {config.ambience}
                            </p>

                            {config.ambiencePoints.length > 0 && (
                                <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                                    {config.ambiencePoints.map((point) => (
                                        <li key={point.title} className="border-t border-cream/12 pt-4">
                                            <span className="flex items-center gap-2 font-sans text-[12px] font-medium text-cream">
                                                <ServiceIcon name="sparkle" className="size-4 text-copper" />
                                                {point.title}
                                            </span>
                                            <p className="mt-1 font-sans text-[12px] leading-relaxed text-paper">
                                                {point.subtitle}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </section>

                <section id="casa" className="mx-auto max-w-[1240px] px-4 py-20 md:px-8 md:py-28">
                    <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
                        <div className="order-2 lg:order-1">
                            <span className="font-sans text-[10px] font-medium tracking-[0.3em] text-copper uppercase">
                                La casa
                            </span>
                            <h2 className="mt-4 font-display text-[clamp(38px,5vw,64px)] leading-[0.95] font-light tracking-[-0.02em] text-cream">
                                Detalle en
                                <br />
                                <span className="text-copper">cada rincón.</span>
                            </h2>
                            <p className="mt-6 max-w-[480px] font-sans text-[15px] leading-[1.9] text-paper">
                                {config.space}
                            </p>
                            <div className="mt-8 grid gap-3 border-t border-cream/12 pt-6 font-sans text-[12px] text-paper">
                                <span className="flex items-start gap-3">
                                    <MapPin className="mt-0.5 size-4 shrink-0 text-copper" strokeWidth={1.6} aria-hidden="true" />
                                    <span>
                                        {config.addressLines.map((line, index) => (
                                            <span key={line} className="block">
                                                {line}
                                            </span>
                                        ))}
                                    </span>
                                </span>
                                <span className="flex items-start gap-3">
                                    <Clock className="mt-0.5 size-4 shrink-0 text-copper" strokeWidth={1.6} aria-hidden="true" />
                                    <span>
                                        {config.hoursLines.map((line, index) => (
                                            <span key={line} className="block">
                                                {line}
                                            </span>
                                        ))}
                                    </span>
                                </span>
                            </div>
                        </div>
                        <div className="order-1 aspect-[5/6] overflow-hidden border border-cream/12 bg-surface lg:order-2">
                            <img
                                src={config.images.space}
                                alt="Interior de la casa"
                                className="h-full w-full object-cover"
                            />
                        </div>
                    </div>
                </section>

                <section id="reservar" className="mx-auto max-w-[1240px] px-4 py-20 md:px-8 md:py-28">
                    <div className="mb-10 max-w-[600px]">
                        <span className="font-sans text-[10px] font-medium tracking-[0.3em] text-copper uppercase">
                            Reservas
                        </span>
                        <h2 className="mt-4 font-display text-[clamp(40px,5vw,68px)] leading-[0.95] font-light tracking-[-0.02em] text-cream">
                            Tu momento,
                            <br />
                            <span className="text-copper">a tu hora.</span>
                        </h2>
                    </div>
                    <BookingSection
                        config={config}
                        design="salon"
                        selectedServiceId={selectedServiceId}
                        onChooseService={setSelectedServiceId}
                    />
                </section>
            </main>

            <footer className="mx-auto max-w-[1240px] border-t border-cream/12 px-4 py-12 md:px-8">
                <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
                    <div>
                        <div className="font-display text-[18px] font-medium tracking-[0.18em] text-cream uppercase">
                            {config.brandTop} <span className="text-copper">{config.brandBottom}</span>
                        </div>
                        <p className="mt-4 max-w-[280px] font-sans text-[13px] leading-[1.8] text-paper">
                            {config.category}
                        </p>
                    </div>
                    <div className="grid gap-3 font-sans text-[13px] text-paper">
                        <a
                            href={`mailto:${config.email}`}
                            className="flex items-center gap-3 no-underline transition-colors hover:text-copper"
                        >
                            <Mail className="size-4 shrink-0 text-copper" strokeWidth={1.6} aria-hidden="true" />
                            {config.email}
                        </a>
                        <span className="flex items-center gap-3">
                            <AtSign className="size-4 shrink-0 text-copper" strokeWidth={1.6} aria-hidden="true" />
                            {config.instagram}
                        </span>
                        <a
                            href={phoneHref}
                            className="flex items-center gap-3 no-underline transition-colors hover:text-copper"
                        >
                            <Phone className="size-4 shrink-0 text-copper" strokeWidth={1.6} aria-hidden="true" />
                            {config.phone}
                        </a>
                    </div>
                    <div className="grid gap-3 font-sans text-[13px] text-paper">
                        <span className="flex items-start gap-3">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-copper" strokeWidth={1.6} aria-hidden="true" />
                            <span>
                                {config.addressLines.map((line) => (
                                    <span key={line} className="block">
                                        {line}
                                    </span>
                                ))}
                            </span>
                        </span>
                        <span className="flex items-start gap-3">
                            <Clock className="mt-0.5 size-4 shrink-0 text-copper" strokeWidth={1.6} aria-hidden="true" />
                            <span>
                                {config.hoursLines.map((line) => (
                                    <span key={line} className="block">
                                        {line}
                                    </span>
                                ))}
                            </span>
                        </span>
                        <span className="flex items-center gap-3">
                            <MapPin className="size-4 shrink-0 text-copper" strokeWidth={1.6} aria-hidden="true" />
                            {config.city}
                        </span>
                    </div>
                </div>
                <div className="mt-10 flex flex-col gap-2 border-t border-cream/10 pt-5 font-sans text-[10px] tracking-[0.2em] text-stone-muted uppercase sm:flex-row sm:items-center sm:justify-between">
                    <span>
                        © {config.brandFull} {config.year}
                    </span>
                    <span>{config.city}</span>
                </div>
            </footer>

            <div className="fixed inset-x-0 bottom-0 z-30 border-t border-cream/10 bg-ink/95 p-3 backdrop-blur md:hidden">
                <a
                    href="#reservar"
                    onClick={(event) => scrollToSection(event, '#reservar')}
                    className="flex w-full items-center justify-center gap-2 bg-copper py-3.5 font-sans text-[11px] font-medium tracking-[0.16em] text-on-accent uppercase no-underline"
                >
                    Reservar cita
                    <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
                </a>
            </div>
        </div>
    );
}
