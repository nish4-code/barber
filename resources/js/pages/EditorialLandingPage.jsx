import { useCallback, useState } from 'react';
import { ArrowUpRight, AtSign, Clock, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { BookingSection } from '../components/BookingSection';

export function EditorialLandingPage({ config }) {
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
            <header className="sticky top-0 z-40 border-b border-cream/20 bg-ink/95 backdrop-blur-sm">
                <div className="mx-auto max-w-[1320px] px-4 md:px-10">
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-cream/12 py-4">
                        <div className="hidden items-center gap-3 font-sans text-[11px] tracking-[0.14em] text-stone-muted md:flex">
                            <span>{config.city}</span>
                            <span className="h-3 w-px bg-cream/20" aria-hidden="true" />
                            <span>{config.since}</span>
                        </div>

                        <a
                            href="#inicio"
                            onClick={(event) => scrollToSection(event, '#inicio')}
                            className="col-start-2 text-center font-display text-[26px] leading-none font-semibold tracking-[0.04em] text-cream no-underline md:text-[36px]"
                        >
                            {config.brandTop}{' '}
                            <span className="font-normal italic text-copper">{config.brandBottom}</span>
                        </a>

                        <div className="flex items-center justify-end gap-3">
                            <a
                                href="#reservar"
                                onClick={(event) => scrollToSection(event, '#reservar')}
                                className="hidden items-center gap-1.5 border border-cream/25 px-4 py-2 font-sans text-[11px] font-medium tracking-[0.12em] text-cream no-underline transition-colors hover:border-copper hover:bg-copper hover:text-on-accent sm:inline-flex"
                            >
                                Reservar cita
                                <ArrowUpRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            </a>
                            <button
                                type="button"
                                onClick={() => setIsMenuOpen((previous) => !previous)}
                                aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                                aria-expanded={isMenuOpen}
                                className="flex size-9 items-center justify-center border border-cream/20 text-cream md:hidden"
                            >
                                {isMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
                            </button>
                        </div>
                    </div>

                    <nav className="hidden items-center justify-center gap-10 py-3 md:flex">
                        {config.navLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(event) => scrollToSection(event, link.href)}
                                className="font-sans text-[12px] tracking-[0.08em] text-paper no-underline transition-colors hover:text-copper"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>
                </div>

                {isMenuOpen && (
                    <nav className="grid gap-1 border-t border-cream/15 bg-surface px-5 py-4 md:hidden">
                        {config.navLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(event) => scrollToSection(event, link.href)}
                                className="border-b border-cream/10 py-3 font-display text-[18px] text-cream no-underline last:border-0"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>
                )}
            </header>

            <main id="inicio">
                <section className="mx-auto max-w-[1320px] px-4 pt-10 pb-20 md:px-10 md:pt-14 md:pb-28">
                    <div className="grid gap-8 border-b border-cream/20 pb-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
                        <h1 className="font-display text-[clamp(48px,7.5vw,108px)] leading-[0.94] font-normal tracking-[-0.02em] text-cream">
                            El arte de cuidar tu imagen con mirada editorial.
                        </h1>
                        <div className="grid gap-6 lg:border-l lg:border-cream/15 lg:pl-8">
                            <p className="font-sans text-[15px] leading-[1.85] text-paper">{config.intro}</p>
                            <div className="flex flex-wrap items-center gap-4">
                                <a
                                    href="#reservar"
                                    onClick={(event) => scrollToSection(event, '#reservar')}
                                    className="inline-flex items-center gap-2 bg-copper px-6 py-3.5 font-sans text-[12px] font-medium tracking-[0.08em] text-on-accent no-underline transition-colors hover:bg-copper-hover"
                                >
                                    Agendar visita
                                    <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
                                </a>
                                <a
                                    href="#servicios"
                                    onClick={(event) => scrollToSection(event, '#servicios')}
                                    className="font-sans text-[12px] font-medium text-cream underline decoration-copper/60 underline-offset-4 hover:text-copper"
                                >
                                    Explorar carta
                                </a>
                            </div>
                        </div>
                    </div>

                    <div className="relative mt-8">
                        <div className="aspect-[16/9] max-h-[620px] w-full overflow-hidden bg-surface">
                            <img
                                src={config.images.hero}
                                alt={config.brandFull}
                                className="h-full w-full object-cover"
                            />
                        </div>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-cream/15 pb-4 font-sans text-[12px] text-stone-muted">
                            <span>{config.category}</span>
                            <span>{config.hours}</span>
                            <span>{config.addressShort}</span>
                        </div>
                    </div>
                </section>

                <section id="servicios" className="mx-auto max-w-[1320px] px-4 py-16 md:px-10 md:py-24">
                    <div className="grid gap-12 lg:grid-cols-[0.42fr_0.58fr] lg:items-start">
                        <div className="lg:sticky lg:top-32">
                            <p className="font-sans text-[12px] tracking-[0.14em] text-copper">Carta de servicios</p>
                            <h2 className="mt-3 font-display text-[clamp(36px,4.5vw,58px)] leading-[1.02] font-normal text-cream">
                                Curaduría de corte, color y ritual.
                            </h2>
                            <p className="mt-5 max-w-[360px] font-sans text-[14px] leading-[1.85] text-paper">
                                Selecciona el servicio que mejor acompaña tu estilo. Cada cita incluye diagnóstico personalizado y acabado.
                            </p>
                            {config.quote && (
                                <blockquote className="mt-8 border-l-2 border-copper pl-5">
                                    <p className="font-display text-[22px] leading-[1.4] italic text-cream">
                                        “{config.quote}”
                                    </p>
                                    {config.quoteBy && (
                                        <footer className="mt-2 font-sans text-[12px] text-stone-muted">
                                            {config.quoteBy}
                                        </footer>
                                    )}
                                </blockquote>
                            )}
                        </div>

                        <div className="border-t border-cream/25">
                            {config.services.map((service) => (
                                <button
                                    key={service.id}
                                    type="button"
                                    onClick={() => handleSelectService(service.id)}
                                    className="group flex w-full flex-col gap-3 border-0 border-b border-cream/15 bg-transparent py-7 text-left transition-colors hover:bg-surface/70 sm:flex-row sm:items-baseline sm:justify-between sm:px-4"
                                >
                                    <div className="max-w-[460px]">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <span className="font-display text-[26px] leading-tight text-cream">
                                                {service.name}
                                            </span>
                                            {service.featured && (
                                                <span className="border border-copper/50 px-2 py-0.5 font-sans text-[10px] font-medium text-copper">
                                                    Recomendado
                                                </span>
                                            )}
                                        </div>
                                        <p className="mt-1.5 font-sans text-[13px] leading-[1.7] text-paper">
                                            {service.detail}
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-5 sm:flex-col sm:items-end sm:gap-1">
                                        <span className="font-display text-[26px] text-cream">{service.price}</span>
                                        <span className="inline-flex items-center gap-1.5 font-sans text-[11px] text-stone-muted">
                                            <Clock className="size-3 text-copper" aria-hidden="true" />
                                            {service.duration}
                                        </span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="ambiente" className="border-y border-cream/15 bg-surface/60 py-20 md:py-28">
                    <div className="mx-auto max-w-[1320px] px-4 md:px-10">
                        <div className="grid gap-8 md:grid-cols-2">
                            <figure className="grid gap-4">
                                <div className="aspect-[4/5] overflow-hidden bg-ink-deep">
                                    <img
                                        src={config.images.ambience}
                                        alt="Atmósfera del estudio"
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                                <figcaption className="grid gap-2 pt-2">
                                    <span className="font-display text-[28px] text-cream">La atmósfera</span>
                                    <p className="max-w-[480px] font-sans text-[14px] leading-[1.85] text-paper">
                                        {config.ambience}
                                    </p>
                                </figcaption>
                            </figure>

                            <figure className="grid gap-4 md:mt-16">
                                <div className="aspect-[4/5] overflow-hidden bg-ink-deep">
                                    <img
                                        src={config.images.space}
                                        alt="Espacio interior"
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                                <figcaption className="grid gap-2 pt-2">
                                    <span className="font-display text-[28px] text-cream">El espacio</span>
                                    <p className="max-w-[480px] font-sans text-[14px] leading-[1.85] text-paper">
                                        {config.space}
                                    </p>
                                </figcaption>
                            </figure>
                        </div>

                        {config.ambiencePoints.length > 0 && (
                            <div className="mt-14 grid gap-6 border-t border-cream/15 pt-10 sm:grid-cols-2 lg:grid-cols-4">
                                {config.ambiencePoints.map((point) => (
                                    <div key={point.title} className="grid gap-1.5">
                                        <h3 className="font-display text-[21px] text-cream">{point.title}</h3>
                                        <p className="font-sans text-[13px] leading-[1.7] text-paper">
                                            {point.subtitle}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {config.portfolio.length > 0 && (
                    <section id="casa" className="mx-auto max-w-[1320px] px-4 py-16 md:px-10 md:py-24">
                        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cream/15 pb-6">
                            <h2 className="font-display text-[clamp(32px,4vw,48px)] font-normal text-cream">
                                Archivo fotográfico
                            </h2>
                            <span className="font-sans text-[12px] text-stone-muted">{config.instagram}</span>
                        </div>
                        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {config.portfolio.slice(0, 6).map((item) => (
                                <figure key={item.id} className="grid gap-2.5">
                                    <div className="aspect-[4/3] overflow-hidden bg-surface">
                                        <img
                                            src={item.image}
                                            alt={item.title}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                    <figcaption className="flex items-baseline justify-between gap-2">
                                        <span className="font-display text-[20px] text-cream">{item.title}</span>
                                        <span className="font-sans text-[11px] text-stone-muted">{item.category}</span>
                                    </figcaption>
                                </figure>
                            ))}
                        </div>
                    </section>
                )}

                <section id="reservar" className="mx-auto max-w-[1320px] px-4 py-16 md:px-10 md:py-24">
                    <div className="mb-10 border-b border-cream/20 pb-6">
                        <p className="font-sans text-[12px] tracking-[0.14em] text-copper">Agenda online</p>
                        <h2 className="mt-2 font-display text-[clamp(36px,5vw,60px)] leading-[1] font-normal text-cream">
                            Reserva tu próxima cita.
                        </h2>
                    </div>
                    <BookingSection
                        config={config}
                        design="editorial"
                        selectedServiceId={selectedServiceId}
                        onChooseService={setSelectedServiceId}
                    />
                </section>
            </main>

            <footer className="border-t border-cream/20 bg-ink-deep/60">
                <div className="mx-auto grid max-w-[1320px] gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:px-10">
                    <div>
                        <p className="font-display text-[30px] leading-none text-cream">
                            {config.brandTop} <span className="italic text-copper">{config.brandBottom}</span>
                        </p>
                        <p className="mt-3 max-w-[320px] font-sans text-[13px] leading-[1.8] text-paper">
                            {config.category}
                        </p>
                    </div>
                    <div className="grid gap-2.5 font-sans text-[13px] text-paper">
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
                    <div className="grid gap-2.5 font-sans text-[13px] text-paper">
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
                </div>
                <div className="mx-auto flex max-w-[1320px] items-center justify-between border-t border-cream/10 px-4 py-5 font-sans text-[11px] text-stone-muted md:px-10">
                    <span>© {config.brandFull} {config.year}</span>
                    <span>{config.city}</span>
                </div>
            </footer>
        </div>
    );
}
