import { useCallback, useState } from 'react';
import { ArrowUpRight, AtSign, Clock, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { BookingSection } from '../components/BookingSection';

export function HorizonLandingPage({ config }) {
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
            <header className="fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-ink/85 to-transparent">
                <div className="mx-auto flex max-w-[1560px] items-center justify-between gap-6 px-5 py-5 md:px-10">
                    <a href="#inicio" onClick={(event) => scrollToSection(event, '#inicio')} className="font-display text-[20px] font-semibold tracking-[0.12em] text-on-image uppercase no-underline">
                        {config.brandTop} {config.brandBottom}
                    </a>
                    <nav className="hidden items-center gap-8 md:flex">
                        {config.navLinks.map((link) => (
                            <a key={link.href} href={link.href} onClick={(event) => scrollToSection(event, link.href)} className="font-sans text-[13px] text-on-image no-underline transition-colors hover:text-copper">
                                {link.label}
                            </a>
                        ))}
                    </nav>
                    <div className="flex items-center gap-3">
                        <a href="#reservar" onClick={(event) => scrollToSection(event, '#reservar')} className="hidden bg-copper px-6 py-2.5 font-sans text-[13px] font-semibold text-on-accent no-underline transition-colors hover:bg-copper-hover sm:inline-flex">
                            Reservar
                        </a>
                        <button type="button" onClick={() => setIsMenuOpen((previous) => !previous)} aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={isMenuOpen} className="flex size-9 items-center justify-center border border-on-image/30 text-on-image md:hidden">
                            {isMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
                        </button>
                    </div>
                </div>
                {isMenuOpen && (
                    <nav className="grid gap-1 bg-ink px-5 py-3 md:hidden">
                        {config.navLinks.map((link) => (
                            <a key={link.href} href={link.href} onClick={(event) => scrollToSection(event, link.href)} className="py-2.5 font-sans text-[14px] text-cream no-underline">
                                {link.label}
                            </a>
                        ))}
                    </nav>
                )}
            </header>

            <main>
                <section id="inicio" className="relative flex min-h-[92vh] items-end overflow-hidden">
                    <img src={config.images.hero} alt={config.brandFull} className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,7,6,0.35)_0%,rgba(8,7,6,0.15)_40%,rgba(8,7,6,0.92)_100%)]" />
                    <div className="relative mx-auto grid w-full max-w-[1560px] gap-8 px-5 pb-14 md:px-10 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
                        <h1 className="font-display text-[clamp(44px,7.5vw,112px)] leading-[0.96] font-semibold tracking-[-0.03em] text-on-image">
                            Cada silla, una historia bien contada.
                        </h1>
                        <div className="grid gap-5">
                            <p className="font-sans text-[15px] leading-[1.75] text-on-image/85">{config.intro}</p>
                            <a href="#reservar" onClick={(event) => scrollToSection(event, '#reservar')} className="inline-flex w-fit items-center gap-2 bg-copper px-7 py-3.5 font-sans text-[13px] font-semibold text-on-accent no-underline transition-colors hover:bg-copper-hover">
                                Reservar ahora
                                <ArrowUpRight className="size-4" aria-hidden="true" />
                            </a>
                        </div>
                    </div>
                </section>

                <section id="servicios" className="mx-auto max-w-[1560px] px-5 py-16 md:px-10 md:py-24">
                    <div className="grid gap-12 lg:grid-cols-[0.35fr_0.65fr]">
                        <h2 className="font-display text-[clamp(30px,3.6vw,50px)] leading-[1.05] font-semibold tracking-[-0.02em] text-cream">Lo que hacemos</h2>
                        <div className="border-t border-cream/20">
                            {config.services.map((service) => (
                                <button key={service.id} type="button" onClick={() => handleSelectService(service.id)} className="group grid w-full grid-cols-[1fr_auto] items-center gap-6 border-0 border-b border-cream/15 bg-transparent py-6 text-left transition-colors hover:bg-surface/60 md:px-3">
                                    <div>
                                        <span className="font-display text-[22px] font-medium text-cream md:text-[28px]">{service.name}</span>
                                        <p className="mt-1 max-w-[520px] font-sans text-[13px] leading-[1.7] text-paper">{service.detail}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="block font-display text-[22px] text-copper md:text-[28px]">{service.price}</span>
                                        <span className="mt-1 inline-flex items-center gap-1 font-sans text-[11px] text-stone-muted"><Clock className="size-3" aria-hidden="true" />{service.duration}</span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="ambiente" className="relative flex min-h-[70vh] items-center overflow-hidden">
                    <img src={config.images.space} alt="Sala de espera" className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,7,6,0.88)_0%,rgba(8,7,6,0.35)_70%,rgba(8,7,6,0.1)_100%)]" />
                    <div className="relative mx-auto w-full max-w-[1560px] px-5 py-20 md:px-10">
                        <div className="max-w-[520px]">
                            <h2 className="font-display text-[clamp(30px,3.6vw,50px)] leading-[1.05] font-semibold tracking-[-0.02em] text-on-image">El lugar</h2>
                            <p className="mt-5 font-sans text-[15px] leading-[1.85] text-on-image/85">{config.space}</p>
                        </div>
                    </div>
                </section>

                <section id="casa" className="relative flex min-h-[70vh] items-center justify-end overflow-hidden">
                    <img src={config.images.ambience} alt="Detalle del trabajo" className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-[linear-gradient(270deg,rgba(8,7,6,0.88)_0%,rgba(8,7,6,0.35)_70%,rgba(8,7,6,0.1)_100%)]" />
                    <div className="relative mx-auto flex w-full max-w-[1560px] justify-end px-5 py-20 md:px-10">
                        <div className="max-w-[520px]">
                            <h2 className="font-display text-[clamp(30px,3.6vw,50px)] leading-[1.05] font-semibold tracking-[-0.02em] text-on-image">El detalle</h2>
                            <p className="mt-5 font-sans text-[15px] leading-[1.85] text-on-image/85">{config.ambience}</p>
                        </div>
                    </div>
                </section>

                <section id="reservar" className="mx-auto max-w-[1560px] px-5 py-16 md:px-10 md:py-24">
                    <h2 className="mb-10 font-display text-[clamp(30px,3.6vw,50px)] leading-[1.05] font-semibold tracking-[-0.02em] text-cream">Reserva tu turno</h2>
                    <BookingSection config={config} design="horizon" selectedServiceId={selectedServiceId} onChooseService={setSelectedServiceId} />
                </section>
            </main>

            <footer className="border-t border-cream/15">
                <div className="mx-auto flex max-w-[1560px] flex-wrap items-center justify-between gap-6 px-5 py-10 font-sans text-[13px] text-paper md:px-10">
                    <span className="font-display text-[18px] font-semibold tracking-[0.1em] text-cream uppercase">{config.brandFull}</span>
                    <a href={phoneHref} className="inline-flex items-center gap-2 no-underline hover:text-copper"><Phone className="size-3.5 text-copper" aria-hidden="true" />{config.phone}</a>
                    <a href={`mailto:${config.email}`} className="inline-flex items-center gap-2 no-underline hover:text-copper"><Mail className="size-3.5 text-copper" aria-hidden="true" />{config.email}</a>
                    <span className="inline-flex items-center gap-2"><AtSign className="size-3.5 text-copper" aria-hidden="true" />{config.instagram}</span>
                    <span className="inline-flex items-center gap-2"><MapPin className="size-3.5 text-copper" aria-hidden="true" />{config.addressLines.join(', ')}</span>
                </div>
            </footer>
        </div>
    );
}
