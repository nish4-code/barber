import { useCallback, useState } from 'react';
import { ArrowUpRight, AtSign, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { BookingSection } from '../components/BookingSection';

export function SplitLandingPage({ config }) {
    const [selectedServiceId, setSelectedServiceId] = useState(config.services[0]?.id ?? null);

    const scrollToSection = useCallback((event, href) => {
        const target = document.querySelector(href);

        if (target) {
            event.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, []);

    const handleSelectService = useCallback((serviceId) => {
        setSelectedServiceId(serviceId);
        document.querySelector('#reservar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, []);

    const phoneHref = `tel:${config.phone.replace(/[^+0-9]/g, '')}`;

    return (
        <div id="inicio" className="min-h-screen bg-ink text-cream lg:grid lg:grid-cols-[minmax(380px,44vw)_1fr]">
            <aside className="relative flex min-h-[72vh] flex-col justify-between overflow-hidden border-b border-cream/15 p-6 md:p-10 lg:sticky lg:top-0 lg:h-screen lg:min-h-0 lg:border-r lg:border-b-0">
                <img
                    src={config.images.hero}
                    alt={config.brandFull}
                    className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,14,12,0.72)_0%,rgba(8,14,12,0.28)_45%,rgba(8,14,12,0.92)_100%)]" />

                <div className="relative flex items-center justify-between gap-4">
                    <a
                        href="#inicio"
                        onClick={(event) => scrollToSection(event, '#inicio')}
                        className="font-display text-[22px] font-bold tracking-[-0.02em] text-on-image no-underline"
                    >
                        {config.brandTop} <span className="text-copper">{config.brandBottom}</span>
                    </a>
                    <span className="border border-on-image/25 bg-ink/50 px-3 py-1 font-sans text-[11px] text-on-image backdrop-blur">
                        {config.city}
                    </span>
                </div>

                <div className="relative my-auto py-10">
                    <p className="font-sans text-[11px] tracking-[0.22em] text-copper uppercase">
                        {config.since}
                    </p>
                    <h1 className="mt-4 font-display text-[clamp(36px,4.5vw,60px)] leading-[0.98] font-bold tracking-[-0.03em] text-on-image">
                        Presencia, corte y estilo en paralelo.
                    </h1>
                    <nav className="mt-8 flex flex-wrap gap-2">
                        {config.navLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={(event) => scrollToSection(event, link.href)}
                                className="border border-on-image/20 bg-ink/45 px-3.5 py-2 font-sans text-[12px] text-on-image no-underline backdrop-blur transition-colors hover:border-copper hover:text-copper"
                            >
                                {link.label}
                            </a>
                        ))}
                    </nav>
                </div>

                <div className="relative flex flex-wrap items-center justify-between gap-4 border-t border-on-image/20 pt-5">
                    <div className="font-sans text-[12px] text-on-image/85">
                        <span className="block">{config.hours}</span>
                        <span className="block opacity-75">{config.addressShort}</span>
                    </div>
                    <a
                        href="#reservar"
                        onClick={(event) => scrollToSection(event, '#reservar')}
                        className="inline-flex items-center gap-2 bg-copper px-5 py-3 font-sans text-[12px] font-semibold text-on-accent no-underline transition-colors hover:bg-copper-hover"
                    >
                        Reservar ahora
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                </div>
            </aside>

            <main className="min-w-0 divide-y divide-cream/12">
                <section className="px-6 py-14 md:px-12 md:py-20">
                    <p className="font-sans text-[11px] tracking-[0.22em] text-copper uppercase">
                        {config.category}
                    </p>
                    <p className="mt-5 max-w-[600px] font-display text-[clamp(24px,2.8vw,34px)] leading-[1.3] font-medium text-cream">
                        {config.intro}
                    </p>
                    <div className="mt-8 flex flex-wrap gap-6 font-sans text-[13px] text-paper">
                        <a href={phoneHref} className="inline-flex items-center gap-2 no-underline hover:text-copper">
                            <Phone className="size-4 text-copper" aria-hidden="true" />
                            {config.phone}
                        </a>
                        <span className="inline-flex items-center gap-2">
                            <AtSign className="size-4 text-copper" aria-hidden="true" />
                            {config.instagram}
                        </span>
                    </div>
                </section>

                <section id="servicios" className="px-6 py-14 md:px-12 md:py-20">
                    <div className="flex items-baseline justify-between gap-4">
                        <h2 className="font-display text-[clamp(28px,3.2vw,40px)] font-bold tracking-[-0.02em] text-cream">
                            Servicios
                        </h2>
                        <span className="font-sans text-[12px] text-stone-muted">Toca para reservar</span>
                    </div>

                    <div className="mt-8 grid gap-3">
                        {config.services.map((service) => (
                            <button
                                key={service.id}
                                type="button"
                                onClick={() => handleSelectService(service.id)}
                                className="group flex flex-col justify-between gap-3 border border-cream/12 bg-surface/65 p-5 text-left transition-colors hover:border-copper sm:flex-row sm:items-center"
                            >
                                <div>
                                    <div className="flex items-center gap-2.5">
                                        <span className="font-display text-[20px] font-bold text-cream">
                                            {service.name}
                                        </span>
                                        {service.featured && (
                                            <span className="bg-copper px-2 py-0.5 font-sans text-[10px] font-semibold text-on-accent">
                                                Destacado
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-1 font-sans text-[13px] text-paper">{service.detail}</p>
                                </div>
                                <div className="flex shrink-0 items-center gap-4 sm:flex-col sm:items-end sm:gap-1">
                                    <span className="font-display text-[22px] font-bold text-copper">
                                        {service.price}
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-sans text-[11px] text-stone-muted">
                                        <Clock className="size-3" aria-hidden="true" />
                                        {service.duration}
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>
                </section>

                <section id="ambiente" className="grid gap-8 px-6 py-14 md:px-12 md:py-20">
                    <div className="grid gap-6 sm:grid-cols-2">
                        <div className="aspect-[4/3] overflow-hidden bg-surface">
                            <img
                                src={config.images.ambience}
                                alt="Detalle del ambiente"
                                className="h-full w-full object-cover"
                            />
                        </div>
                        <div id="casa" className="aspect-[4/3] overflow-hidden bg-surface">
                            <img
                                src={config.images.space}
                                alt="Interior del local"
                                className="h-full w-full object-cover"
                            />
                        </div>
                    </div>
                    <div className="grid gap-6 sm:grid-cols-2">
                        <div>
                            <h3 className="font-display text-[22px] font-bold text-cream">Ambiente</h3>
                            <p className="mt-2 font-sans text-[14px] leading-[1.8] text-paper">{config.ambience}</p>
                        </div>
                        <div>
                            <h3 className="font-display text-[22px] font-bold text-cream">El espacio</h3>
                            <p className="mt-2 font-sans text-[14px] leading-[1.8] text-paper">{config.space}</p>
                        </div>
                    </div>
                </section>

                <section id="reservar" className="px-6 py-14 md:px-12 md:py-20">
                    <h2 className="mb-8 font-display text-[clamp(28px,3.2vw,40px)] font-bold tracking-[-0.02em] text-cream">
                        Reserva tu cita
                    </h2>
                    <BookingSection
                        config={config}
                        design="split"
                        selectedServiceId={selectedServiceId}
                        onChooseService={setSelectedServiceId}
                    />
                </section>

                <footer className="px-6 py-10 md:px-12">
                    <div className="flex flex-wrap items-start justify-between gap-6 font-sans text-[13px] text-paper">
                        <div className="grid gap-1.5">
                            <span className="inline-flex items-center gap-2 text-cream">
                                <MapPin className="size-4 text-copper" aria-hidden="true" />
                                {config.addressLines.join(' · ')}
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <Clock className="size-4 text-copper" aria-hidden="true" />
                                {config.hoursLines.join(' · ')}
                            </span>
                        </div>
                        <a href={`mailto:${config.email}`} className="inline-flex items-center gap-2 no-underline hover:text-copper">
                            <Mail className="size-4 text-copper" aria-hidden="true" />
                            {config.email}
                        </a>
                    </div>
                    <p className="mt-6 font-sans text-[11px] text-stone-muted">
                        © {config.brandFull} {config.year} · {config.city}
                    </p>
                </footer>
            </main>
        </div>
    );
}
