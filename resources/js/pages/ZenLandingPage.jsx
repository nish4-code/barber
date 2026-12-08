import { useCallback, useState } from 'react';
import { ArrowUpRight, AtSign, Clock, Leaf, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { BookingSection } from '../components/BookingSection';

export function ZenLandingPage({ config }) {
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
            <header className="sticky top-0 z-40 border-b border-cream/10 bg-ink/90 backdrop-blur-md">
                <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-6 px-5 py-5 md:px-10">
                    <a
                        href="#inicio"
                        onClick={(event) => scrollToSection(event, '#inicio')}
                        className="flex items-center gap-2.5 font-display text-[22px] font-normal tracking-[0.04em] text-cream no-underline"
                    >
                        <Leaf className="size-4 text-copper" strokeWidth={1.5} aria-hidden="true" />
                        {config.brandTop} {config.brandBottom}
                    </a>

                    <nav className="hidden items-center gap-8 md:flex">
                        {config.navLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(event) => scrollToSection(event, link.href)}
                                className="font-sans text-[13px] text-paper no-underline transition-colors hover:text-copper"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>

                    <div className="flex items-center gap-3">
                        <a
                            href="#reservar"
                            onClick={(event) => scrollToSection(event, '#reservar')}
                            className="hidden rounded-full bg-copper px-6 py-2.5 font-sans text-[12px] font-medium text-on-accent no-underline transition-colors hover:bg-copper-hover sm:inline-flex"
                        >
                            Reservar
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
                </div>

                {isMenuOpen && (
                    <nav className="grid gap-1 border-t border-cream/10 bg-surface px-5 py-4 md:hidden">
                        {config.navLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(event) => scrollToSection(event, link.href)}
                                className="py-2.5 font-sans text-[14px] text-cream no-underline"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>
                )}
            </header>

            <main id="inicio">
                <section className="mx-auto grid max-w-[1360px] gap-12 px-5 py-14 md:px-10 md:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
                    <div>
                        <p className="font-sans text-[12px] tracking-[0.18em] text-copper">{config.city}</p>
                        <h1 className="mt-5 max-w-[620px] font-display text-[clamp(42px,6vw,84px)] leading-[1.04] font-light tracking-[-0.02em] text-cream">
                            Pausa, calma y cuidado sin prisa.
                        </h1>
                        <p className="mt-6 max-w-[520px] font-sans text-[15px] leading-[1.9] text-paper">
                            {config.intro}
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-4">
                            <a
                                href="#reservar"
                                onClick={(event) => scrollToSection(event, '#reservar')}
                                className="inline-flex items-center gap-2 rounded-full bg-copper px-8 py-3.5 font-sans text-[13px] font-medium text-on-accent no-underline transition-colors hover:bg-copper-hover"
                            >
                                Reservar un momento
                                <ArrowUpRight className="size-4" aria-hidden="true" />
                            </a>
                            <a
                                href="#servicios"
                                onClick={(event) => scrollToSection(event, '#servicios')}
                                className="font-sans text-[13px] text-paper underline decoration-copper/50 underline-offset-4 hover:text-cream"
                            >
                                Descubrir rituales
                            </a>
                        </div>
                        <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-cream/12 pt-6 font-sans text-[13px]">
                            <div>
                                <dt className="text-stone-muted">Horario</dt>
                                <dd className="mt-1 text-cream">{config.hours}</dd>
                            </div>
                            <div>
                                <dt className="text-stone-muted">Dirección</dt>
                                <dd className="mt-1 text-cream">{config.addressShort}</dd>
                            </div>
                        </dl>
                    </div>

                    <div className="aspect-[4/5] max-h-[680px] w-full overflow-hidden rounded-t-[240px] rounded-b-3xl bg-surface lg:ml-auto lg:max-w-[560px]">
                        <img src={config.images.hero} alt={config.brandFull} className="h-full w-full object-cover" />
                    </div>
                </section>

                <section id="servicios" className="mx-auto max-w-[1360px] px-5 py-14 md:px-10 md:py-20">
                    <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
                        <div className="lg:sticky lg:top-28 lg:self-start">
                            <p className="font-sans text-[12px] tracking-[0.18em] text-copper">Menú de rituales</p>
                            <h2 className="mt-3 font-display text-[clamp(32px,4.2vw,52px)] leading-[1.1] font-light text-cream">
                                Servicios pensados para tu ritmo.
                            </h2>
                            {config.quote && (
                                <p className="mt-8 max-w-[380px] border-l border-copper/60 pl-5 font-display text-[20px] leading-[1.5] font-light italic text-paper">
                                    “{config.quote}”
                                </p>
                            )}
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            {config.services.map((service) => (
                                <button
                                    key={service.id}
                                    type="button"
                                    onClick={() => handleSelectService(service.id)}
                                    className="flex flex-col justify-between gap-5 rounded-2xl border border-cream/10 bg-surface/75 p-6 text-left transition-colors hover:border-copper/50"
                                >
                                    <div>
                                        <span className="font-display text-[22px] font-normal text-cream">{service.name}</span>
                                        <p className="mt-1.5 font-sans text-[13px] leading-[1.75] text-paper">{service.detail}</p>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-cream/10 pt-4">
                                        <span className="inline-flex items-center gap-1.5 font-sans text-[12px] text-stone-muted">
                                            <Clock className="size-3" aria-hidden="true" />
                                            {service.duration}
                                        </span>
                                        <span className="font-display text-[22px] text-copper">{service.price}</span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="ambiente" className="mx-auto grid max-w-[1360px] gap-8 px-5 py-14 md:px-10 md:py-20 lg:grid-cols-[0.8fr_1.2fr]">
                    <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-surface">
                        <img src={config.images.ambience} alt="Ambiente tranquilo" className="h-full w-full object-cover" />
                    </div>
                    <div className="grid gap-6">
                        <div id="casa" className="aspect-[16/9] overflow-hidden rounded-3xl bg-surface">
                            <img src={config.images.space} alt="Espacio interior" className="h-full w-full object-cover" />
                        </div>
                        <div className="grid gap-6 sm:grid-cols-2">
                            <div>
                                <h3 className="font-display text-[26px] font-light text-cream">Atmósfera</h3>
                                <p className="mt-2 font-sans text-[14px] leading-[1.85] text-paper">{config.ambience}</p>
                            </div>
                            <div>
                                <h3 className="font-display text-[26px] font-light text-cream">El espacio</h3>
                                <p className="mt-2 font-sans text-[14px] leading-[1.85] text-paper">{config.space}</p>
                            </div>
                        </div>
                    </div>
                </section>

                <section id="reservar" className="mx-auto max-w-[1360px] px-5 py-14 md:px-10 md:py-20">
                    <div className="mb-10 max-w-[560px]">
                        <p className="font-sans text-[12px] tracking-[0.18em] text-copper">Agenda</p>
                        <h2 className="mt-3 font-display text-[clamp(32px,4.2vw,52px)] leading-[1.1] font-light text-cream">
                            Elige tu día y hora.
                        </h2>
                    </div>
                    <BookingSection
                        config={config}
                        design="zen"
                        selectedServiceId={selectedServiceId}
                        onChooseService={setSelectedServiceId}
                    />
                </section>
            </main>

            <footer className="border-t border-cream/10">
                <div className="mx-auto flex max-w-[1360px] flex-wrap items-start justify-between gap-8 px-5 py-12 md:px-10">
                    <div>
                        <p className="font-display text-[24px] text-cream">
                            {config.brandTop} {config.brandBottom}
                        </p>
                        <p className="mt-2 font-sans text-[13px] text-paper">{config.hours}</p>
                    </div>
                    <div className="grid gap-2.5 font-sans text-[13px] text-paper">
                        <a href={phoneHref} className="inline-flex items-center gap-2 no-underline hover:text-copper">
                            <Phone className="size-3.5 text-copper" aria-hidden="true" />
                            {config.phone}
                        </a>
                        <a href={`mailto:${config.email}`} className="inline-flex items-center gap-2 no-underline hover:text-copper">
                            <Mail className="size-3.5 text-copper" aria-hidden="true" />
                            {config.email}
                        </a>
                        <span className="inline-flex items-center gap-2">
                            <AtSign className="size-3.5 text-copper" aria-hidden="true" />
                            {config.instagram}
                        </span>
                    </div>
                    <div className="grid gap-2.5 font-sans text-[13px] text-paper">
                        {config.addressLines.map((line) => (
                            <span key={line} className="inline-flex items-center gap-2">
                                <MapPin className="size-3.5 text-copper" aria-hidden="true" />
                                {line}
                            </span>
                        ))}
                    </div>
                </div>
                <div className="mx-auto max-w-[1360px] border-t border-cream/10 px-5 py-5 font-sans text-[11px] text-stone-muted md:px-10">
                    © {config.brandFull} {config.year}
                </div>
            </footer>
        </div>
    );
}
