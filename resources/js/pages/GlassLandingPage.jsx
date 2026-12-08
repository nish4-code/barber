import { useCallback, useState } from 'react';
import { ArrowUpRight, AtSign, Clock, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { BookingSection } from '../components/BookingSection';

const glassPanel = 'rounded-2xl border border-cream/15 bg-ink/45 backdrop-blur-xl';

export function GlassLandingPage({ config }) {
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
            <section id="inicio" className="relative flex min-h-screen flex-col overflow-hidden">
                <img src={config.images.hero} alt={config.brandFull} className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(6,8,12,0.88)_0%,rgba(6,8,12,0.55)_50%,rgba(6,8,12,0.25)_100%)]" />

                <header className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-5 py-6 md:px-10">
                    <a href="#inicio" onClick={(event) => scrollToSection(event, '#inicio')} className="font-display text-[22px] font-bold tracking-[-0.02em] text-on-image no-underline">
                        {config.brandTop} <span className="text-copper">{config.brandBottom}</span>
                    </a>
                    <nav className={`${glassPanel} hidden items-center gap-1 rounded-full px-2 py-1.5 md:flex`}>
                        {config.navLinks.map((link) => (
                            <a key={link.href} href={link.href} onClick={(event) => scrollToSection(event, link.href)} className="rounded-full px-4 py-1.5 font-sans text-[13px] text-on-image no-underline transition-colors hover:bg-cream/10">
                                {link.label}
                            </a>
                        ))}
                    </nav>
                    <div className="flex items-center gap-3">
                        <a href="#reservar" onClick={(event) => scrollToSection(event, '#reservar')} className="hidden rounded-full bg-copper px-5 py-2.5 font-sans text-[13px] font-semibold text-on-accent no-underline transition-colors hover:bg-copper-hover sm:inline-flex">
                            Reservar
                        </a>
                        <button type="button" onClick={() => setIsMenuOpen((previous) => !previous)} aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={isMenuOpen} className={`${glassPanel} flex size-10 items-center justify-center text-on-image md:hidden`}>
                            {isMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
                        </button>
                    </div>
                </header>

                {isMenuOpen && (
                    <nav className={`${glassPanel} relative z-30 mx-5 grid gap-1 p-3 md:hidden`}>
                        {config.navLinks.map((link) => (
                            <a key={link.href} href={link.href} onClick={(event) => scrollToSection(event, link.href)} className="rounded-xl px-4 py-3 font-sans text-[14px] text-on-image no-underline hover:bg-cream/10">
                                {link.label}
                            </a>
                        ))}
                    </nav>
                )}

                <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end gap-10 px-5 pt-16 pb-12 md:px-10 lg:flex-row lg:items-end lg:justify-between">
                    <div className="max-w-[720px]">
                        <p className="font-sans text-[13px] text-copper">{config.category}</p>
                        <h1 className="mt-4 font-display text-[clamp(44px,7vw,100px)] leading-[0.98] font-bold tracking-[-0.04em] text-on-image">
                            La noche también merece un buen corte.
                        </h1>
                        <p className="mt-6 max-w-[520px] font-sans text-[16px] leading-[1.75] text-on-image/80">{config.intro}</p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <a href="#reservar" onClick={(event) => scrollToSection(event, '#reservar')} className="inline-flex items-center gap-2 rounded-full bg-copper px-7 py-3.5 font-sans text-[14px] font-semibold text-on-accent no-underline transition-colors hover:bg-copper-hover">
                                Reservar turno
                                <ArrowUpRight className="size-4" aria-hidden="true" />
                            </a>
                            <a href="#servicios" onClick={(event) => scrollToSection(event, '#servicios')} className={`${glassPanel} rounded-full px-7 py-3.5 font-sans text-[14px] text-on-image no-underline transition-colors hover:bg-cream/10`}>
                                Ver servicios
                            </a>
                        </div>
                    </div>

                    <div className={`${glassPanel} grid w-full gap-4 p-6 text-on-image lg:w-[320px]`}>
                        <div className="flex items-start gap-3 font-sans text-[13px]">
                            <Clock className="mt-0.5 size-4 shrink-0 text-copper" aria-hidden="true" />
                            <span>{config.hoursLines.map((line) => (<span key={line} className="block">{line}</span>))}</span>
                        </div>
                        <div className="flex items-start gap-3 border-t border-cream/15 pt-4 font-sans text-[13px]">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-copper" aria-hidden="true" />
                            <span>{config.addressLines.map((line) => (<span key={line} className="block">{line}</span>))}</span>
                        </div>
                    </div>
                </div>
            </section>

            <main>
                <section id="servicios" className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <h2 className="max-w-[560px] font-display text-[clamp(32px,4.5vw,60px)] leading-[1.02] font-bold tracking-[-0.03em] text-cream">
                            Servicios con acabado de estudio.
                        </h2>
                        <p className="max-w-[320px] font-sans text-[14px] leading-[1.75] text-paper">Elige uno y te llevamos directo a la agenda.</p>
                    </div>
                    <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {config.services.map((service) => (
                            <button key={service.id} type="button" onClick={() => handleSelectService(service.id)} className="group flex flex-col justify-between gap-8 rounded-2xl border border-cream/12 bg-surface/70 p-6 text-left backdrop-blur transition-colors hover:border-copper">
                                <div>
                                    <div className="flex items-start justify-between gap-4">
                                        <h3 className="font-display text-[22px] font-semibold tracking-[-0.01em] text-cream">{service.name}</h3>
                                        <span className="font-display text-[22px] font-semibold text-copper">{service.price}</span>
                                    </div>
                                    <p className="mt-3 font-sans text-[13px] leading-[1.7] text-paper">{service.detail}</p>
                                </div>
                                <span className="inline-flex items-center gap-1.5 font-sans text-[12px] text-stone-muted">
                                    <Clock className="size-3.5 text-copper" aria-hidden="true" />
                                    {service.duration}
                                </span>
                            </button>
                        ))}
                    </div>
                </section>

                <section id="ambiente" className="relative overflow-hidden">
                    <img src={config.images.space} alt="Lounge" className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-ink/70" />
                    <div className="relative mx-auto grid max-w-[1440px] gap-6 px-5 py-20 md:px-10 md:py-28 lg:grid-cols-[1fr_1fr]">
                        <div className={`${glassPanel} p-8 md:p-10`}>
                            <h2 className="font-display text-[clamp(28px,3.5vw,44px)] leading-[1.05] font-bold tracking-[-0.03em] text-on-image">El ambiente</h2>
                            <p className="mt-4 font-sans text-[15px] leading-[1.8] text-on-image/80">{config.ambience}</p>
                        </div>
                        <div id="casa" className={`${glassPanel} p-8 md:p-10`}>
                            <h2 className="font-display text-[clamp(28px,3.5vw,44px)] leading-[1.05] font-bold tracking-[-0.03em] text-on-image">El lounge</h2>
                            <p className="mt-4 font-sans text-[15px] leading-[1.8] text-on-image/80">{config.space}</p>
                        </div>
                    </div>
                </section>

                <section id="reservar" className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
                    <h2 className="mb-10 font-display text-[clamp(32px,4.5vw,60px)] leading-[1.02] font-bold tracking-[-0.03em] text-cream">Reserva en segundos.</h2>
                    <BookingSection config={config} design="glass" selectedServiceId={selectedServiceId} onChooseService={setSelectedServiceId} />
                </section>
            </main>

            <footer className="border-t border-cream/12">
                <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-6 px-5 py-10 font-sans text-[13px] text-paper md:px-10">
                    <span className="font-display text-[18px] font-bold text-cream">{config.brandFull}</span>
                    <a href={phoneHref} className="inline-flex items-center gap-2 no-underline hover:text-copper"><Phone className="size-3.5 text-copper" aria-hidden="true" />{config.phone}</a>
                    <a href={`mailto:${config.email}`} className="inline-flex items-center gap-2 no-underline hover:text-copper"><Mail className="size-3.5 text-copper" aria-hidden="true" />{config.email}</a>
                    <span className="inline-flex items-center gap-2"><AtSign className="size-3.5 text-copper" aria-hidden="true" />{config.instagram}</span>
                    <span className="text-stone-muted">© {config.year} {config.city}</span>
                </div>
            </footer>
        </div>
    );
}
