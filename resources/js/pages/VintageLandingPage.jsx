import { useCallback, useState } from 'react';
import { ArrowUpRight, AtSign, Award, Clock, Mail, MapPin, Menu, Phone, Scissors, X } from 'lucide-react';
import { BookingSection } from '../components/BookingSection';

export function VintageLandingPage({ config }) {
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
            <header className="border-b border-copper/35 bg-ink-deep/90">
                <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-6 px-5 py-5 md:px-10">
                    <a
                        href="#inicio"
                        onClick={(event) => scrollToSection(event, '#inicio')}
                        className="flex items-center gap-3 no-underline"
                    >
                        <Scissors className="size-5 text-copper" strokeWidth={1.5} aria-hidden="true" />
                        <span className="font-display text-[22px] tracking-[0.16em] text-cream md:text-[26px]">
                            {config.brandTop} {config.brandBottom}
                        </span>
                    </a>

                    <nav className="hidden items-center gap-8 md:flex">
                        {config.navLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(event) => scrollToSection(event, link.href)}
                                className="font-sans text-[11px] tracking-[0.2em] text-paper uppercase no-underline transition-colors hover:text-copper"
                            >
                                {link.label}
                            </a>
                        ))}
                        <a
                            href="#reservar"
                            onClick={(event) => scrollToSection(event, '#reservar')}
                            className="border border-copper px-4 py-1.5 font-sans text-[11px] font-medium tracking-[0.18em] text-copper uppercase no-underline transition-colors hover:bg-copper hover:text-on-accent"
                        >
                            Reservar
                        </a>
                    </nav>

                    <button
                        type="button"
                        onClick={() => setIsMenuOpen((previous) => !previous)}
                        aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                        aria-expanded={isMenuOpen}
                        className="flex size-9 items-center justify-center border border-copper/40 text-cream md:hidden"
                    >
                        {isMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
                    </button>
                </div>

                {isMenuOpen && (
                    <nav className="grid gap-1 border-t border-copper/20 px-5 py-3 md:hidden">
                        {config.navLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(event) => scrollToSection(event, link.href)}
                                className="py-2.5 font-sans text-[12px] tracking-[0.18em] text-cream uppercase no-underline"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>
                )}
            </header>

            <main id="inicio" className="mx-auto max-w-[1360px] px-5 py-12 md:px-10 md:py-16">
                <section className="grid gap-10 border border-copper/35 p-3 lg:grid-cols-[1.1fr_0.9fr]">
                    <div className="flex flex-col justify-center border border-copper/20 bg-surface/40 p-8 md:p-14">
                        <p className="font-sans text-[11px] tracking-[0.26em] text-copper uppercase">{config.category}</p>
                        <h1 className="mt-5 font-display text-[clamp(36px,5vw,68px)] leading-[1.06] font-normal tracking-[0.03em] text-cream">
                            Oficio clásico, navaja fina y tiempo bien servido.
                        </h1>
                        <div className="my-7 flex max-w-[260px] items-center gap-3">
                            <span className="h-px flex-1 bg-copper/40" />
                            <Award className="size-4 text-copper" aria-hidden="true" />
                            <span className="h-px flex-1 bg-copper/40" />
                        </div>
                        <p className="max-w-[540px] font-sans text-[15px] leading-[1.85] text-paper">{config.intro}</p>
                        <div className="mt-8 flex flex-wrap items-center gap-4">
                            <a
                                href="#reservar"
                                onClick={(event) => scrollToSection(event, '#reservar')}
                                className="inline-flex items-center gap-2 bg-copper px-8 py-3.5 font-sans text-[11px] font-semibold tracking-[0.2em] text-on-accent uppercase no-underline transition-colors hover:bg-copper-hover"
                            >
                                Solicitar sillón
                                <ArrowUpRight className="size-4" aria-hidden="true" />
                            </a>
                            <a
                                href="#servicios"
                                onClick={(event) => scrollToSection(event, '#servicios')}
                                className="border border-copper/45 px-7 py-3.5 font-sans text-[11px] font-medium tracking-[0.2em] text-cream uppercase no-underline transition-colors hover:border-copper hover:text-copper"
                            >
                                Ver tarifas
                            </a>
                        </div>
                    </div>
                    <div className="min-h-[360px] overflow-hidden border border-copper/30 p-2">
                        <img src={config.images.hero} alt={config.brandFull} className="h-full w-full object-cover sepia-[0.15]" />
                    </div>
                </section>

                <section id="servicios" className="grid gap-10 py-16 md:py-24 lg:grid-cols-[0.7fr_1.3fr]">
                    <div className="lg:sticky lg:top-8 lg:self-start">
                        <p className="font-sans text-[11px] tracking-[0.26em] text-copper uppercase">Lista de precios</p>
                        <h2 className="mt-3 font-display text-[clamp(32px,4.2vw,52px)] leading-[1.08] tracking-[0.04em] text-cream">
                            Servicios de la Casa
                        </h2>
                        {config.quote && (
                            <p className="mt-8 max-w-[380px] border-l-2 border-copper/50 pl-5 font-display text-[20px] leading-[1.5] italic text-paper">
                                “{config.quote}”
                            </p>
                        )}
                    </div>

                    <div className="border-2 border-double border-copper/45 bg-surface/55 p-6 md:p-10">
                        <div className="grid gap-6">
                            {config.services.map((service) => (
                                <button
                                    key={service.id}
                                    type="button"
                                    onClick={() => handleSelectService(service.id)}
                                    className="w-full border-0 bg-transparent p-2 text-left transition-colors hover:bg-ink/40"
                                >
                                    <div className="flex items-baseline gap-3">
                                        <span className="font-display text-[20px] tracking-[0.04em] text-cream md:text-[24px]">
                                            {service.name}
                                        </span>
                                        <span className="flex-1 border-b border-dotted border-copper/45" aria-hidden="true" />
                                        <span className="font-display text-[20px] text-copper md:text-[24px]">{service.price}</span>
                                    </div>
                                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 font-sans text-[13px] text-paper">
                                        <span>{service.detail}</span>
                                        <span className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] text-stone-muted uppercase">
                                            <Clock className="size-3 text-copper" aria-hidden="true" />
                                            {service.duration}
                                        </span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="ambiente" className="grid gap-10 pb-16 md:grid-cols-2 md:pb-24">
                    <article className="border border-copper/30 bg-surface/35 p-5">
                        <div className="aspect-[4/3] overflow-hidden border border-copper/20">
                            <img src={config.images.ambience} alt="Ambiente clásico" className="h-full w-full object-cover sepia-[0.15]" />
                        </div>
                        <h3 className="mt-6 font-display text-[26px] tracking-[0.04em] text-cream">Ritual y atmósfera</h3>
                        <p className="mt-3 max-w-[560px] font-sans text-[14px] leading-[1.85] text-paper">{config.ambience}</p>
                    </article>
                    <article id="casa" className="border border-copper/30 bg-surface/35 p-5">
                        <div className="aspect-[4/3] overflow-hidden border border-copper/20">
                            <img src={config.images.space} alt="Salón tradicional" className="h-full w-full object-cover sepia-[0.15]" />
                        </div>
                        <h3 className="mt-6 font-display text-[26px] tracking-[0.04em] text-cream">Nuestra casa</h3>
                        <p className="mt-3 max-w-[560px] font-sans text-[14px] leading-[1.85] text-paper">{config.space}</p>
                    </article>
                </section>

                <section id="reservar" className="py-10 md:py-16">
                    <div className="mb-10 max-w-[560px]">
                        <p className="font-sans text-[11px] tracking-[0.26em] text-copper uppercase">Reservaciones</p>
                        <h2 className="mt-3 font-display text-[clamp(32px,4.2vw,52px)] tracking-[0.04em] text-cream">Aparta tu turno</h2>
                    </div>
                    <BookingSection
                        config={config}
                        design="vintage"
                        selectedServiceId={selectedServiceId}
                        onChooseService={setSelectedServiceId}
                    />
                </section>
            </main>

            <footer className="border-t border-copper/35 bg-ink-deep">
                <div className="mx-auto flex max-w-[1360px] flex-wrap items-start justify-between gap-8 px-5 py-12 md:px-10">
                    <div>
                        <p className="font-display text-[24px] tracking-[0.16em] text-cream">
                            {config.brandTop} {config.brandBottom}
                        </p>
                        <p className="mt-2 font-sans text-[12px] tracking-[0.18em] text-stone-muted uppercase">{config.since}</p>
                    </div>
                    <div className="grid gap-2.5 font-sans text-[13px] text-paper">
                        <a href={phoneHref} className="flex items-center gap-2 no-underline hover:text-copper">
                            <Phone className="size-3.5 text-copper" aria-hidden="true" />
                            {config.phone}
                        </a>
                        <a href={`mailto:${config.email}`} className="flex items-center gap-2 no-underline hover:text-copper">
                            <Mail className="size-3.5 text-copper" aria-hidden="true" />
                            {config.email}
                        </a>
                        <span className="flex items-center gap-2">
                            <AtSign className="size-3.5 text-copper" aria-hidden="true" />
                            {config.instagram}
                        </span>
                    </div>
                    <div className="grid gap-2.5 font-sans text-[13px] text-paper">
                        <span className="flex items-center gap-2">
                            <MapPin className="size-3.5 text-copper" aria-hidden="true" />
                            {config.addressLines.join(', ')}
                        </span>
                        <span className="flex items-center gap-2">
                            <Clock className="size-3.5 text-copper" aria-hidden="true" />
                            {config.hoursLines.join(' · ')}
                        </span>
                    </div>
                </div>
                <div className="mx-auto max-w-[1360px] border-t border-copper/20 px-5 py-5 font-sans text-[11px] tracking-[0.2em] text-stone-muted uppercase md:px-10">
                    © {config.brandFull} · {config.year} · {config.city}
                </div>
            </footer>
        </div>
    );
}
