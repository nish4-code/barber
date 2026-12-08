import { useCallback, useState } from 'react';
import { ArrowUpRight, AtSign, Clock, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { BookingSection } from '../components/BookingSection';

export function RetroLandingPage({ config }) {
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
            <header className="bg-copper text-on-accent">
                <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-5 py-4 md:px-10">
                    <a href="#inicio" onClick={(event) => scrollToSection(event, '#inicio')} className="font-display text-[26px] leading-none font-black tracking-[-0.03em] text-on-accent no-underline md:text-[32px]">
                        {config.brandTop} {config.brandBottom}
                    </a>
                    <nav className="hidden items-center gap-7 md:flex">
                        {config.navLinks.map((link) => (
                            <a key={link.href} href={link.href} onClick={(event) => scrollToSection(event, link.href)} className="font-sans text-[14px] font-semibold text-on-accent no-underline hover:underline">
                                {link.label}
                            </a>
                        ))}
                    </nav>
                    <div className="flex items-center gap-3">
                        <a href="#reservar" onClick={(event) => scrollToSection(event, '#reservar')} className="hidden rounded-full bg-ink px-6 py-2.5 font-sans text-[13px] font-bold text-cream no-underline sm:inline-flex">
                            Reservar
                        </a>
                        <button type="button" onClick={() => setIsMenuOpen((previous) => !previous)} aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={isMenuOpen} className="flex size-9 items-center justify-center rounded-full bg-ink text-cream md:hidden">
                            {isMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
                        </button>
                    </div>
                </div>
                {isMenuOpen && (
                    <nav className="grid gap-1 border-t border-on-accent/20 px-5 py-3 md:hidden">
                        {config.navLinks.map((link) => (
                            <a key={link.href} href={link.href} onClick={(event) => scrollToSection(event, link.href)} className="py-2.5 font-sans text-[15px] font-semibold text-on-accent no-underline">
                                {link.label}
                            </a>
                        ))}
                    </nav>
                )}
            </header>

            <main id="inicio">
                <section className="mx-auto grid max-w-[1400px] gap-10 px-5 py-14 md:px-10 md:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
                    <div>
                        <span className="inline-block rounded-full bg-rust px-4 py-1.5 font-sans text-[12px] font-bold text-on-accent">{config.since} en {config.city}</span>
                        <h1 className="mt-6 font-display text-[clamp(48px,8vw,116px)] leading-[0.92] font-black tracking-[-0.05em] text-cream">
                            Peinados con buena onda.
                        </h1>
                        <p className="mt-6 max-w-[520px] font-sans text-[17px] leading-[1.7] text-paper">{config.intro}</p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <a href="#reservar" onClick={(event) => scrollToSection(event, '#reservar')} className="inline-flex items-center gap-2 rounded-full bg-copper px-8 py-4 font-sans text-[15px] font-bold text-on-accent no-underline transition-colors hover:bg-copper-hover">
                                Reservar mi cita
                                <ArrowUpRight className="size-4" aria-hidden="true" />
                            </a>
                            <a href="#servicios" onClick={(event) => scrollToSection(event, '#servicios')} className="rounded-full border-2 border-cream px-8 py-4 font-sans text-[15px] font-bold text-cream no-underline transition-colors hover:bg-cream hover:text-ink">
                                Ver precios
                            </a>
                        </div>
                    </div>
                    <div className="relative">
                        <div className="absolute -top-4 -right-4 size-full rounded-[48px] bg-copper" aria-hidden="true" />
                        <div className="relative aspect-[5/6] overflow-hidden rounded-[48px] border-4 border-cream bg-surface">
                            <img src={config.images.hero} alt={config.brandFull} className="h-full w-full object-cover" />
                        </div>
                    </div>
                </section>

                <section id="servicios" className="bg-surface py-16 md:py-24">
                    <div className="mx-auto max-w-[1400px] px-5 md:px-10">
                        <h2 className="font-display text-[clamp(36px,5.5vw,76px)] leading-[0.95] font-black tracking-[-0.04em] text-cream">Nuestro menú</h2>
                        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {config.services.map((service, index) => (
                                <button key={service.id} type="button" onClick={() => handleSelectService(service.id)} className={`flex flex-col justify-between gap-8 rounded-[32px] border-4 border-cream p-7 text-left transition-transform hover:-translate-y-1 ${index % 3 === 0 ? 'bg-copper text-on-accent' : index % 3 === 1 ? 'bg-ink text-cream' : 'bg-rust text-on-accent'}`}>
                                    <div>
                                        <h3 className="font-display text-[26px] leading-tight font-black tracking-[-0.02em]">{service.name}</h3>
                                        <p className="mt-2 font-sans text-[14px] leading-[1.65] opacity-85">{service.detail}</p>
                                    </div>
                                    <div className="flex items-end justify-between">
                                        <span className="font-display text-[34px] leading-none font-black">{service.price}</span>
                                        <span className="inline-flex items-center gap-1.5 font-sans text-[13px] font-semibold">
                                            <Clock className="size-4" aria-hidden="true" />
                                            {service.duration}
                                        </span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="ambiente" className="mx-auto grid max-w-[1400px] gap-8 px-5 py-16 md:px-10 md:py-24 lg:grid-cols-2">
                    <div className="grid gap-6">
                        <h2 className="font-display text-[clamp(32px,4.5vw,60px)] leading-[0.98] font-black tracking-[-0.04em] text-cream">El salón</h2>
                        <p className="max-w-[520px] font-sans text-[16px] leading-[1.75] text-paper">{config.ambience}</p>
                        <div className="aspect-[4/5] overflow-hidden rounded-[40px] border-4 border-cream bg-surface">
                            <img src={config.images.ambience} alt="Detalle del salón" className="h-full w-full object-cover" />
                        </div>
                    </div>
                    <div id="casa" className="grid gap-6 lg:pt-24">
                        <div className="aspect-[4/3] overflow-hidden rounded-[40px] border-4 border-cream bg-surface">
                            <img src={config.images.space} alt="Espacio interior" className="h-full w-full object-cover" />
                        </div>
                        <p className="max-w-[520px] font-sans text-[16px] leading-[1.75] text-paper">{config.space}</p>
                        {config.quote && (
                            <blockquote className="rounded-[32px] bg-copper p-7 font-display text-[24px] leading-[1.3] font-bold text-on-accent">
                                “{config.quote}”
                            </blockquote>
                        )}
                    </div>
                </section>

                <section id="reservar" className="mx-auto max-w-[1400px] px-5 pb-20 md:px-10">
                    <h2 className="mb-10 font-display text-[clamp(36px,5.5vw,76px)] leading-[0.95] font-black tracking-[-0.04em] text-cream">Reserva tu lugar</h2>
                    <BookingSection config={config} design="retro" selectedServiceId={selectedServiceId} onChooseService={setSelectedServiceId} />
                </section>
            </main>

            <footer className="bg-copper text-on-accent">
                <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-6 px-5 py-10 font-sans text-[14px] font-semibold md:px-10">
                    <span className="font-display text-[22px] font-black">{config.brandFull}</span>
                    <a href={phoneHref} className="inline-flex items-center gap-2 text-on-accent no-underline"><Phone className="size-4" aria-hidden="true" />{config.phone}</a>
                    <a href={`mailto:${config.email}`} className="inline-flex items-center gap-2 text-on-accent no-underline"><Mail className="size-4" aria-hidden="true" />{config.email}</a>
                    <span className="inline-flex items-center gap-2"><AtSign className="size-4" aria-hidden="true" />{config.instagram}</span>
                    <span className="inline-flex items-center gap-2"><MapPin className="size-4" aria-hidden="true" />{config.addressShort}</span>
                </div>
            </footer>
        </div>
    );
}
