import { useCallback, useState } from 'react';
import { ArrowUpRight, AtSign, Clock, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { BookingSection } from '../components/BookingSection';

export function BoldLandingPage({ config }) {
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
    const marqueeItems = [...config.services.map((service) => service.name), config.brandFull];

    return (
        <div className="min-h-screen bg-ink text-cream">
            <header className="fixed inset-x-0 top-0 z-40 border-b border-cream/10 bg-ink/85 backdrop-blur-md">
                <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-6 px-4 md:px-8">
                    <a
                        href="#inicio"
                        onClick={(event) => scrollToSection(event, '#inicio')}
                        className="font-display text-[20px] leading-none font-black tracking-[-0.03em] text-cream uppercase no-underline md:text-[26px]"
                    >
                        {config.brandTop}
                        <span className="text-copper">.</span>
                        <span className="text-copper">{config.brandBottom}</span>
                    </a>

                    <nav className="hidden items-center gap-7 lg:flex">
                        {config.navLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(event) => scrollToSection(event, link.href)}
                                className="font-sans text-[11px] font-bold tracking-[0.22em] text-cream uppercase no-underline transition-colors hover:text-copper"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>

                    <div className="flex items-center gap-3">
                        <a
                            href="#reservar"
                            onClick={(event) => scrollToSection(event, '#reservar')}
                            className="hidden items-center gap-2 bg-copper px-5 py-3 font-sans text-[11px] font-bold tracking-[0.16em] text-on-accent uppercase no-underline transition-colors hover:bg-copper-hover md:inline-flex"
                        >
                            Reservar
                            <ArrowUpRight className="size-4" strokeWidth={2} aria-hidden="true" />
                        </a>
                        <button
                            type="button"
                            onClick={() => setIsMenuOpen((previous) => !previous)}
                            aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                            aria-expanded={isMenuOpen}
                            className="flex size-10 items-center justify-center border border-cream/20 text-cream lg:hidden"
                        >
                            {isMenuOpen ? (
                                <X className="size-5" strokeWidth={1.8} aria-hidden="true" />
                            ) : (
                                <Menu className="size-5" strokeWidth={1.8} aria-hidden="true" />
                            )}
                        </button>
                    </div>
                </div>

                {isMenuOpen && (
                    <nav className="grid gap-1 border-t border-cream/10 bg-surface px-4 py-4 lg:hidden">
                        {config.navLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(event) => scrollToSection(event, link.href)}
                                className="px-2 py-3 font-sans text-[11px] font-bold tracking-[0.22em] text-cream uppercase no-underline"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>
                )}
            </header>

            <main id="inicio">
                <section className="relative flex min-h-screen items-end overflow-hidden pt-24">
                    <img
                        src={config.images.hero}
                        alt="Interior de la barbería"
                        className="absolute inset-0 h-full w-full object-cover grayscale-[0.15] contrast-[1.1]"
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(13,12,11,0.55)_0%,rgba(13,12,11,0.35)_35%,rgba(13,12,11,0.95)_100%)]" />

                    <div className="relative mx-auto w-full max-w-[1440px] px-4 pb-16 md:px-8 md:pb-24">
                        <span className="inline-flex items-center gap-3 border border-cream/20 bg-ink/40 px-4 py-2 font-sans text-[10px] font-bold tracking-[0.28em] text-copper uppercase backdrop-blur">
                            {config.category}
                        </span>

                        <h1 className="mt-6 font-display text-[clamp(64px,13vw,190px)] leading-[0.82] font-black tracking-[-0.05em] text-cream uppercase">
                            Sé tu
                            <br />
                            <span className="text-copper">mejor</span> corte.
                        </h1>

                        <div className="mt-10 flex flex-col gap-8 border-t border-cream/20 pt-8 md:flex-row md:items-end md:justify-between">
                            <p className="max-w-[420px] font-sans text-[15px] leading-[1.8] text-paper">{config.intro}</p>
                            <div className="flex flex-wrap items-center gap-4">
                                <a
                                    href="#reservar"
                                    onClick={(event) => scrollToSection(event, '#reservar')}
                                    className="inline-flex items-center gap-3 bg-copper px-8 py-4 font-sans text-[12px] font-bold tracking-[0.16em] text-on-accent uppercase no-underline transition-colors hover:bg-copper-hover"
                                >
                                    Reservar ahora
                                    <ArrowUpRight className="size-4" strokeWidth={2} aria-hidden="true" />
                                </a>
                                <a
                                    href="#servicios"
                                    onClick={(event) => scrollToSection(event, '#servicios')}
                                    className="font-sans text-[12px] font-bold tracking-[0.16em] text-cream uppercase no-underline underline-offset-4 hover:text-copper hover:underline"
                                >
                                    Ver servicios
                                </a>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="overflow-hidden border-y border-cream/10 bg-copper py-3">
                    <div className="bold-marquee flex w-max items-center gap-8">
                        {[...marqueeItems, ...marqueeItems].map((item, index) => (
                            <span
                                key={`${item}-${index}`}
                                className="flex items-center gap-8 font-display text-[16px] font-black tracking-[0.06em] text-on-accent uppercase md:text-[20px]"
                            >
                                {item}
                                <span className="size-2 bg-on-accent" aria-hidden="true" />
                            </span>
                        ))}
                    </div>
                </div>

                <section id="servicios" className="mx-auto max-w-[1440px] px-4 py-20 md:px-8 md:py-28">
                    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                        <div>
                            <span className="font-sans text-[10px] font-bold tracking-[0.3em] text-copper uppercase">
                                El menú
                            </span>
                            <h2 className="mt-4 font-display text-[clamp(48px,7vw,104px)] leading-[0.88] font-black tracking-[-0.04em] text-cream uppercase">
                                Cortes con
                                <br />
                                <span className="text-copper">carácter.</span>
                            </h2>
                        </div>
                        <p className="max-w-[280px] font-sans text-[13px] leading-[1.8] text-paper">
                            Sin listas eternas. Estos son los servicios que hacemos mejor. Elige uno y guarda tu sitio.
                        </p>
                    </div>

                    <div className="mt-12 border-t border-cream/15">
                        {config.services.map((service, index) => (
                            <button
                                key={service.id}
                                type="button"
                                onClick={() => handleSelectService(service.id)}
                                className="group grid w-full grid-cols-[44px_1fr_auto] items-center gap-4 border-0 border-b border-cream/15 bg-transparent py-6 text-left transition-colors hover:bg-surface md:grid-cols-[80px_1fr_160px_auto] md:gap-6 md:px-4 md:py-8"
                            >
                                <span className="font-display text-[20px] font-black text-copper md:text-[28px]">
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                                <span>
                                    <b className="flex flex-wrap items-center gap-3 font-display text-[24px] font-black tracking-[-0.02em] text-cream uppercase md:text-[38px]">
                                        {service.name}
                                        {service.featured && (
                                            <i className="bg-copper px-2 py-1 font-sans text-[9px] font-bold tracking-[0.18em] text-on-accent uppercase not-italic">
                                                Top
                                            </i>
                                        )}
                                    </b>
                                    <small className="mt-1 block font-sans text-[12px] text-paper md:text-[13px]">
                                        {service.detail}
                                    </small>
                                </span>
                                <span className="hidden items-center gap-2 font-sans text-[10px] font-bold tracking-[0.18em] text-stone-muted uppercase md:flex">
                                    <Clock className="size-3.5 text-copper" strokeWidth={1.8} aria-hidden="true" />
                                    {service.duration}
                                </span>
                                <strong className="flex items-center gap-3 font-display text-[22px] font-black text-cream md:text-[30px]">
                                    {service.price}
                                    <ArrowUpRight
                                        className="size-5 text-copper transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                                        strokeWidth={2}
                                        aria-hidden="true"
                                    />
                                </strong>
                            </button>
                        ))}
                    </div>
                </section>

                <section id="ambiente" className="mx-auto max-w-[1440px] px-4 py-20 md:px-8 md:py-28">
                    <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
                        <div className="aspect-[16/11] overflow-hidden bg-surface">
                            <img
                                src={config.images.ambience}
                                alt="Ambiente de la barbería"
                                className="h-full w-full object-cover contrast-[1.05]"
                            />
                        </div>
                        <div className="border-l-4 border-copper pl-6 md:pl-8">
                            <span className="font-sans text-[10px] font-bold tracking-[0.3em] text-copper uppercase">
                                La energía
                            </span>
                            <h2 className="mt-4 font-display text-[clamp(40px,5vw,72px)] leading-[0.9] font-black tracking-[-0.03em] text-cream uppercase">
                                Entra.
                                <br />
                                <span className="text-copper">Sube.</span>
                            </h2>
                            <p className="mt-6 max-w-[420px] font-sans text-[15px] leading-[1.85] text-paper">
                                {config.ambience}
                            </p>
                            <ul className="mt-8 grid gap-3">
                                {config.ambiencePoints.map((point) => (
                                    <li key={point.title} className="flex items-start gap-3 border-t border-cream/15 pt-3">
                                        <span className="mt-1 size-2 shrink-0 bg-copper" aria-hidden="true" />
                                        <div>
                                            <span className="font-display text-[17px] font-black tracking-[-0.01em] text-cream uppercase">
                                                {point.title}
                                            </span>
                                            <p className="mt-1 font-sans text-[12px] leading-relaxed text-paper">
                                                {point.subtitle}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </section>

                <section id="casa" className="mx-auto max-w-[1440px] px-4 py-20 md:px-8 md:py-28">
                    <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
                        <div>
                            <span className="font-sans text-[10px] font-bold tracking-[0.3em] text-copper uppercase">
                                La casa
                            </span>
                            <h2 className="mt-4 font-display text-[clamp(40px,5vw,72px)] leading-[0.9] font-black tracking-[-0.03em] text-cream uppercase">
                                Hecho
                                <br />
                                <span className="text-copper">a mano.</span>
                            </h2>
                            <p className="mt-6 max-w-[420px] font-sans text-[15px] leading-[1.85] text-paper">
                                {config.space}
                            </p>
                            <div className="mt-8 grid gap-3 border-t border-cream/15 pt-5 font-sans text-[12px] text-paper">
                                <span className="flex items-start gap-3">
                                    <MapPin className="mt-0.5 size-4 shrink-0 text-copper" strokeWidth={1.8} aria-hidden="true" />
                                    <span>
                                        {config.addressLines.map((line) => (
                                            <span key={line} className="block">
                                                {line}
                                            </span>
                                        ))}
                                    </span>
                                </span>
                                <span className="flex items-start gap-3">
                                    <Clock className="mt-0.5 size-4 shrink-0 text-copper" strokeWidth={1.8} aria-hidden="true" />
                                    <span>
                                        {config.hoursLines.map((line) => (
                                            <span key={line} className="block">
                                                {line}
                                            </span>
                                        ))}
                                    </span>
                                </span>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="overflow-hidden bg-surface sm:col-span-2">
                                <img
                                    src={config.images.space}
                                    alt="Interior del local"
                                    className="h-[280px] w-full object-cover md:h-[360px]"
                                />
                            </div>
                            {config.portfolio.slice(0, 2).map((item) => (
                                <div key={item.id} className="overflow-hidden bg-surface">
                                    <img
                                        src={item.image}
                                        alt={item.title}
                                        className="h-[180px] w-full object-cover md:h-[220px]"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="reservar" className="mx-auto max-w-[1440px] px-4 py-20 md:px-8 md:py-28">
                    <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                        <div>
                            <span className="font-sans text-[10px] font-bold tracking-[0.3em] text-copper uppercase">
                                Reservas
                            </span>
                            <h2 className="mt-4 font-display text-[clamp(48px,7vw,104px)] leading-[0.88] font-black tracking-[-0.04em] text-cream uppercase">
                                Guarda
                                <br />
                                <span className="text-copper">tu sitio.</span>
                            </h2>
                        </div>
                        <p className="max-w-[280px] font-sans text-[13px] leading-[1.8] text-paper">
                            Elige servicio, día y hora. Te esperamos con la máquina lista.
                        </p>
                    </div>
                    <BookingSection
                        config={config}
                        design="barber"
                        selectedServiceId={selectedServiceId}
                        onChooseService={setSelectedServiceId}
                    />
                </section>
            </main>

            <footer className="border-t border-cream/15">
                <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-12 md:grid-cols-[1.3fr_1fr_1fr] md:px-8">
                    <div>
                        <div className="font-display text-[26px] font-black tracking-[-0.03em] text-cream uppercase">
                            {config.brandTop}
                            <span className="text-copper">.</span>
                            <span className="text-copper">{config.brandBottom}</span>
                        </div>
                        <p className="mt-4 max-w-[300px] font-sans text-[13px] leading-[1.8] text-paper">
                            {config.category}
                        </p>
                    </div>
                    <div className="grid gap-3 font-sans text-[13px] text-paper">
                        <a
                            href={`mailto:${config.email}`}
                            className="flex items-center gap-3 no-underline transition-colors hover:text-copper"
                        >
                            <Mail className="size-4 shrink-0 text-copper" strokeWidth={1.8} aria-hidden="true" />
                            {config.email}
                        </a>
                        <span className="flex items-center gap-3">
                            <AtSign className="size-4 shrink-0 text-copper" strokeWidth={1.8} aria-hidden="true" />
                            {config.instagram}
                        </span>
                        <a
                            href={phoneHref}
                            className="flex items-center gap-3 no-underline transition-colors hover:text-copper"
                        >
                            <Phone className="size-4 shrink-0 text-copper" strokeWidth={1.8} aria-hidden="true" />
                            {config.phone}
                        </a>
                    </div>
                    <div className="grid gap-3 font-sans text-[13px] text-paper">
                        <span className="flex items-start gap-3">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-copper" strokeWidth={1.8} aria-hidden="true" />
                            <span>
                                {config.addressLines.map((line) => (
                                    <span key={line} className="block">
                                        {line}
                                    </span>
                                ))}
                            </span>
                        </span>
                        <span className="flex items-start gap-3">
                            <Clock className="mt-0.5 size-4 shrink-0 text-copper" strokeWidth={1.8} aria-hidden="true" />
                            <span>
                                {config.hoursLines.map((line) => (
                                    <span key={line} className="block">
                                        {line}
                                    </span>
                                ))}
                            </span>
                        </span>
                    </div>
                </div>
                <div className="mx-auto flex max-w-[1440px] flex-col gap-2 border-t border-cream/10 px-4 py-5 font-sans text-[10px] font-bold tracking-[0.2em] text-stone-muted uppercase sm:flex-row sm:items-center sm:justify-between md:px-8">
                    <span>
                        © {config.brandFull} {config.year}
                    </span>
                    <span>{config.city}</span>
                </div>
            </footer>

            <div className="fixed inset-x-0 bottom-0 z-30 border-t border-cream/15 bg-ink/95 p-3 backdrop-blur md:hidden">
                <a
                    href="#reservar"
                    onClick={(event) => scrollToSection(event, '#reservar')}
                    className="flex w-full items-center justify-center gap-2 bg-copper py-3.5 font-sans text-[11px] font-bold tracking-[0.18em] text-on-accent uppercase no-underline"
                >
                    Reservar ahora
                    <ArrowUpRight className="size-4" strokeWidth={2} aria-hidden="true" />
                </a>
            </div>
        </div>
    );
}
