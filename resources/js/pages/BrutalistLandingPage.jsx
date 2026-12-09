import { useCallback, useState } from 'react';
import { ArrowUpRight, AtSign, Clock, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { BookingSection } from '../components/BookingSection';

export function BrutalistLandingPage({ config }) {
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
            <header className="sticky top-0 z-40 border-b-2 border-cream bg-ink">
                <div className="mx-auto grid max-w-[1400px] grid-cols-[1fr_auto] items-stretch md:grid-cols-[auto_1fr_auto]">
                    <a
                        href="#inicio"
                        onClick={(event) => scrollToSection(event, '#inicio')}
                        className="flex items-center border-r-0 px-5 py-4 font-display text-[20px] font-black tracking-[-0.02em] text-cream uppercase no-underline md:border-r-2 md:border-cream"
                    >
                        {config.brandTop}
                        <span className="ml-1.5 bg-copper px-1.5 py-0.5 text-on-accent">{config.brandBottom}</span>
                    </a>

                    <nav className="hidden items-center justify-center gap-8 px-6 md:flex">
                        {config.navLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(event) => scrollToSection(event, link.href)}
                                className="font-mono text-[12px] font-bold tracking-[0.12em] text-cream uppercase no-underline hover:text-copper"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>

                    <div className="flex items-stretch">
                        <a
                            href="#reservar"
                            onClick={(event) => scrollToSection(event, '#reservar')}
                            className="hidden items-center gap-2 border-l-2 border-cream bg-copper px-6 font-mono text-[12px] font-bold tracking-[0.12em] text-on-accent uppercase no-underline transition-colors hover:bg-copper-hover sm:inline-flex"
                        >
                            Reservar
                            <ArrowUpRight className="size-4" strokeWidth={2.5} aria-hidden="true" />
                        </a>
                        <button
                            type="button"
                            onClick={() => setIsMenuOpen((previous) => !previous)}
                            aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                            aria-expanded={isMenuOpen}
                            className="flex w-14 items-center justify-center border-l-2 border-cream bg-ink text-cream md:hidden"
                        >
                            {isMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                        </button>
                    </div>
                </div>

                {isMenuOpen && (
                    <nav className="grid border-t-2 border-cream bg-surface md:hidden">
                        {config.navLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(event) => scrollToSection(event, link.href)}
                                className="border-b border-cream/30 px-5 py-4 font-mono text-[13px] font-bold text-cream uppercase no-underline"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>
                )}
            </header>

            <main id="inicio" className="mx-auto max-w-[1400px] px-4 py-10 md:px-8 md:py-14">
                <section className="grid gap-6 lg:grid-cols-12">
                    <div className="flex flex-col justify-between border-2 border-cream bg-surface p-6 shadow-[8px_8px_0_0_var(--color-copper)] md:p-10 lg:col-span-7">
                        <div>
                            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold uppercase">
                                <span className="border-2 border-cream bg-copper px-2.5 py-1 text-on-accent">
                                    {config.city}
                                </span>
                                <span className="border-2 border-cream px-2.5 py-1 text-cream">
                                    {config.since}
                                </span>
                                <span className="border-2 border-cream px-2.5 py-1 text-paper">
                                    {config.hours}
                                </span>
                            </div>

                            <h1 className="mt-8 font-display text-[clamp(44px,7.5vw,96px)] leading-[0.9] font-black tracking-[-0.04em] text-cream uppercase">
                                Corte crudo. Estilo sin filtro.
                            </h1>

                            <p className="mt-6 max-w-[520px] font-sans text-[15px] leading-[1.8] text-paper">
                                {config.intro}
                            </p>
                        </div>

                        <div className="mt-10 flex flex-wrap gap-4">
                            <a
                                href="#reservar"
                                onClick={(event) => scrollToSection(event, '#reservar')}
                                className="inline-flex items-center gap-2 border-2 border-cream bg-copper px-7 py-4 font-mono text-[12px] font-bold tracking-[0.12em] text-on-accent uppercase no-underline shadow-[4px_4px_0_0_var(--color-cream)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
                            >
                                Agendar turno
                                <ArrowUpRight className="size-4" strokeWidth={2.5} aria-hidden="true" />
                            </a>
                            <a
                                href="#servicios"
                                onClick={(event) => scrollToSection(event, '#servicios')}
                                className="inline-flex items-center gap-2 border-2 border-cream bg-ink px-7 py-4 font-mono text-[12px] font-bold tracking-[0.12em] text-cream uppercase no-underline transition-colors hover:bg-cream hover:text-ink"
                            >
                                Lista de precios
                            </a>
                        </div>
                    </div>

                    <div className="border-2 border-cream bg-ink shadow-[8px_8px_0_0_var(--color-cream)] lg:col-span-5">
                        <div className="h-full min-h-[340px] overflow-hidden">
                            <img
                                src={config.images.hero}
                                alt={config.brandFull}
                                className="h-full w-full object-cover contrast-[1.12]"
                            />
                        </div>
                    </div>
                </section>

                <section id="servicios" className="pt-16 md:pt-24">
                    <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-cream pb-5">
                        <h2 className="font-display text-[clamp(36px,5.5vw,68px)] leading-[0.95] font-black tracking-[-0.03em] text-cream uppercase">
                            Servicios / Tarifas
                        </h2>
                        <span className="font-mono text-[12px] font-bold text-copper uppercase">
                            [{config.services.length} OPCIONES]
                        </span>
                    </div>

                    <div className="mt-8 grid gap-5 md:grid-cols-2">
                        {config.services.map((service, index) => (
                            <button
                                key={service.id}
                                type="button"
                                onClick={() => handleSelectService(service.id)}
                                className="group flex flex-col justify-between gap-5 border-2 border-cream bg-surface p-6 text-left shadow-[6px_6px_0_0_var(--color-copper)] transition-transform hover:-translate-x-1 hover:-translate-y-1"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <span className="font-mono text-[11px] font-bold text-copper">
                                            #{String(index + 1).padStart(2, '0')} · {service.duration}
                                        </span>
                                        <h3 className="mt-2 font-display text-[24px] font-black text-cream uppercase">
                                            {service.name}
                                        </h3>
                                    </div>
                                    <span className="border-2 border-cream bg-copper px-3 py-1.5 font-mono text-[16px] font-bold text-on-accent">
                                        {service.price}
                                    </span>
                                </div>
                                <p className="font-sans text-[13px] leading-[1.7] text-paper">{service.detail}</p>
                            </button>
                        ))}
                    </div>
                </section>

                <section id="ambiente" className="grid gap-6 pt-16 md:grid-cols-2 md:pt-24">
                    <div className="border-2 border-cream bg-surface">
                        <div className="aspect-[16/10] overflow-hidden border-b-2 border-cream">
                            <img
                                src={config.images.ambience}
                                alt="Taller creativo"
                                className="h-full w-full object-cover contrast-[1.08]"
                            />
                        </div>
                        <div className="p-6">
                            <span className="font-mono text-[11px] font-bold text-copper uppercase">[01 / AMBIENTE]</span>
                            <p className="mt-3 font-sans text-[14px] leading-[1.8] text-paper">{config.ambience}</p>
                        </div>
                    </div>

                    <div id="casa" className="border-2 border-cream bg-surface">
                        <div className="aspect-[16/10] overflow-hidden border-b-2 border-cream">
                            <img
                                src={config.images.space}
                                alt="Espacio del estudio"
                                className="h-full w-full object-cover contrast-[1.08]"
                            />
                        </div>
                        <div className="p-6">
                            <span className="font-mono text-[11px] font-bold text-copper uppercase">[02 / ESPACIO]</span>
                            <p className="mt-3 font-sans text-[14px] leading-[1.8] text-paper">{config.space}</p>
                        </div>
                    </div>
                </section>

                <section id="reservar" className="pt-16 md:pt-24">
                    <div className="border-2 border-cream bg-surface p-6 shadow-[8px_8px_0_0_var(--color-copper)] md:p-10">
                        <div className="mb-8 border-b-2 border-cream pb-5">
                            <span className="font-mono text-[11px] font-bold text-copper uppercase">
                                [RESERVA DIRECTA]
                            </span>
                            <h2 className="mt-2 font-display text-[clamp(32px,4.5vw,56px)] leading-[0.95] font-black text-cream uppercase">
                                Bloquea tu turno
                            </h2>
                        </div>
                        <BookingSection
                            config={config}
                            design="brutalist"
                            selectedServiceId={selectedServiceId}
                            onChooseService={setSelectedServiceId}
                        />
                    </div>
                </section>
            </main>

            <footer className="mt-16 border-t-2 border-cream bg-ink-deep">
                <div className="mx-auto grid max-w-[1400px] gap-8 px-4 py-12 md:grid-cols-3 md:px-8">
                    <div>
                        <p className="font-display text-[26px] font-black text-cream uppercase">
                            {config.brandTop} <span className="text-copper">{config.brandBottom}</span>
                        </p>
                        <p className="mt-2 font-mono text-[12px] text-paper">{config.category}</p>
                    </div>
                    <div className="grid gap-2.5 font-mono text-[12px] text-paper">
                        <a href={phoneHref} className="inline-flex items-center gap-2 no-underline hover:text-copper">
                            <Phone className="size-4 text-copper" aria-hidden="true" />
                            {config.phone}
                        </a>
                        <a href={`mailto:${config.email}`} className="inline-flex items-center gap-2 no-underline hover:text-copper">
                            <Mail className="size-4 text-copper" aria-hidden="true" />
                            {config.email}
                        </a>
                        <span className="inline-flex items-center gap-2">
                            <AtSign className="size-4 text-copper" aria-hidden="true" />
                            {config.instagram}
                        </span>
                    </div>
                    <div className="grid gap-2.5 font-mono text-[12px] text-paper">
                        <span className="inline-flex items-start gap-2">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-copper" aria-hidden="true" />
                            {config.addressLines.join(' · ')}
                        </span>
                        <span className="inline-flex items-start gap-2">
                            <Clock className="mt-0.5 size-4 shrink-0 text-copper" aria-hidden="true" />
                            {config.hoursLines.join(' · ')}
                        </span>
                    </div>
                </div>
                <div className="border-t-2 border-cream px-4 py-4 text-center font-mono text-[11px] font-bold text-stone-muted uppercase">
                    © {config.brandFull} · {config.year} · {config.city}
                </div>
            </footer>
        </div>
    );
}
