import { useCallback, useState } from 'react';
import { ArrowUpRight, AtSign, Clock, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { BookingSection } from '../components/BookingSection';

export function GalleryLandingPage({ config }) {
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
    const works = config.portfolio.length > 0 ? config.portfolio : [];
    const mosaic = [config.images.hero, config.images.ambience, config.images.space, ...works.map((item) => item.image)];

    return (
        <div className="min-h-screen bg-ink text-cream">
            <header className="sticky top-0 z-40 border-b border-cream/12 bg-ink/92 backdrop-blur">
                <div className="mx-auto flex max-w-[1560px] items-center justify-between gap-6 px-5 py-4 md:px-8">
                    <a href="#inicio" onClick={(event) => scrollToSection(event, '#inicio')} className="font-display text-[20px] font-semibold tracking-[-0.02em] text-cream no-underline">
                        {config.brandTop} {config.brandBottom}
                    </a>
                    <nav className="hidden items-center gap-7 md:flex">
                        {config.navLinks.map((link) => (
                            <a key={link.href} href={link.href} onClick={(event) => scrollToSection(event, link.href)} className="font-sans text-[13px] text-paper no-underline transition-colors hover:text-copper">
                                {link.label}
                            </a>
                        ))}
                    </nav>
                    <div className="flex items-center gap-3">
                        <a href="#reservar" onClick={(event) => scrollToSection(event, '#reservar')} className="hidden items-center gap-1.5 bg-cream px-5 py-2.5 font-sans text-[13px] font-medium text-ink no-underline transition-colors hover:bg-copper hover:text-on-accent sm:inline-flex">
                            Reservar
                            <ArrowUpRight className="size-4" aria-hidden="true" />
                        </a>
                        <button type="button" onClick={() => setIsMenuOpen((previous) => !previous)} aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={isMenuOpen} className="flex size-9 items-center justify-center border border-cream/20 text-cream md:hidden">
                            {isMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
                        </button>
                    </div>
                </div>
                {isMenuOpen && (
                    <nav className="grid gap-1 border-t border-cream/12 bg-surface px-5 py-3 md:hidden">
                        {config.navLinks.map((link) => (
                            <a key={link.href} href={link.href} onClick={(event) => scrollToSection(event, link.href)} className="py-2.5 font-sans text-[14px] text-cream no-underline">
                                {link.label}
                            </a>
                        ))}
                    </nav>
                )}
            </header>

            <main id="inicio" className="mx-auto max-w-[1560px] px-5 pt-8 pb-16 md:px-8">
                <section className="grid gap-6 lg:grid-cols-12">
                    <div className="flex flex-col justify-between gap-8 lg:col-span-4">
                        <div>
                            <p className="font-sans text-[13px] text-copper">{config.city}, {config.since}</p>
                            <h1 className="mt-4 font-display text-[clamp(38px,4.6vw,68px)] leading-[1] font-semibold tracking-[-0.03em] text-cream">
                                El trabajo habla primero.
                            </h1>
                            <p className="mt-5 max-w-[420px] font-sans text-[15px] leading-[1.8] text-paper">{config.intro}</p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <a href="#reservar" onClick={(event) => scrollToSection(event, '#reservar')} className="inline-flex items-center gap-2 bg-copper px-6 py-3.5 font-sans text-[13px] font-semibold text-on-accent no-underline transition-colors hover:bg-copper-hover">
                                Reservar cita
                                <ArrowUpRight className="size-4" aria-hidden="true" />
                            </a>
                            <a href="#servicios" onClick={(event) => scrollToSection(event, '#servicios')} className="border border-cream/25 px-6 py-3.5 font-sans text-[13px] text-cream no-underline transition-colors hover:border-copper">
                                Servicios
                            </a>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 lg:col-span-8">
                        <div className="col-span-2 aspect-[16/8] overflow-hidden bg-surface">
                            <img src={mosaic[0]} alt={config.brandFull} className="h-full w-full object-cover" />
                        </div>
                        <div className="aspect-[4/3] overflow-hidden bg-surface">
                            <img src={mosaic[1]} alt="Detalle" className="h-full w-full object-cover" />
                        </div>
                        <div className="aspect-[4/3] overflow-hidden bg-surface">
                            <img src={mosaic[2]} alt="Espacio" className="h-full w-full object-cover" />
                        </div>
                    </div>
                </section>

                {works.length > 0 && (
                    <section id="casa" className="pt-16 md:pt-24">
                        <div className="mb-6 flex items-end justify-between gap-4 border-b border-cream/12 pb-4">
                            <h2 className="font-display text-[clamp(26px,3vw,40px)] font-semibold tracking-[-0.02em] text-cream">Portafolio</h2>
                            <span className="font-sans text-[12px] text-stone-muted">{config.instagram}</span>
                        </div>
                        <div className="columns-2 gap-3 md:columns-3 lg:columns-4 [&>*]:mb-3">
                            {works.map((item, index) => (
                                <figure key={item.id} className="group relative break-inside-avoid overflow-hidden bg-surface">
                                    <img src={item.image} alt={item.title} className={`w-full object-cover ${index % 3 === 0 ? 'aspect-[3/4]' : index % 3 === 1 ? 'aspect-square' : 'aspect-[4/5]'}`} />
                                    <figcaption className="absolute inset-x-0 bottom-0 bg-ink/80 px-3 py-2 font-sans text-[12px] text-cream opacity-0 transition-opacity group-hover:opacity-100">
                                        {item.title}
                                    </figcaption>
                                </figure>
                            ))}
                        </div>
                    </section>
                )}

                <section id="servicios" className="pt-16 md:pt-24">
                    <h2 className="mb-6 border-b border-cream/12 pb-4 font-display text-[clamp(26px,3vw,40px)] font-semibold tracking-[-0.02em] text-cream">Servicios</h2>
                    <div className="grid gap-x-10 md:grid-cols-2">
                        {config.services.map((service) => (
                            <button key={service.id} type="button" onClick={() => handleSelectService(service.id)} className="group flex items-start justify-between gap-6 border-0 border-b border-cream/12 bg-transparent py-5 text-left transition-colors hover:bg-surface/60">
                                <div>
                                    <span className="font-display text-[20px] font-medium text-cream">{service.name}</span>
                                    <p className="mt-1 max-w-[420px] font-sans text-[13px] leading-[1.7] text-paper">{service.detail}</p>
                                </div>
                                <div className="shrink-0 text-right">
                                    <span className="block font-display text-[20px] text-copper">{service.price}</span>
                                    <span className="mt-1 inline-flex items-center gap-1 font-sans text-[11px] text-stone-muted"><Clock className="size-3" aria-hidden="true" />{service.duration}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </section>

                <section id="ambiente" className="grid gap-8 pt-16 md:grid-cols-2 md:pt-24">
                    <p className="font-display text-[clamp(22px,2.4vw,32px)] leading-[1.35] text-cream">{config.ambience}</p>
                    <p className="font-sans text-[15px] leading-[1.85] text-paper">{config.space}</p>
                </section>

                <section id="reservar" className="pt-16 md:pt-24">
                    <h2 className="mb-8 border-b border-cream/12 pb-4 font-display text-[clamp(26px,3vw,40px)] font-semibold tracking-[-0.02em] text-cream">Agenda tu cita</h2>
                    <BookingSection config={config} design="gallery" selectedServiceId={selectedServiceId} onChooseService={setSelectedServiceId} />
                </section>
            </main>

            <footer className="border-t border-cream/12">
                <div className="mx-auto flex max-w-[1560px] flex-wrap items-center justify-between gap-6 px-5 py-10 font-sans text-[13px] text-paper md:px-8">
                    <span className="font-display text-[18px] font-semibold text-cream">{config.brandFull}</span>
                    <a href={phoneHref} className="inline-flex items-center gap-2 no-underline hover:text-copper"><Phone className="size-3.5 text-copper" aria-hidden="true" />{config.phone}</a>
                    <a href={`mailto:${config.email}`} className="inline-flex items-center gap-2 no-underline hover:text-copper"><Mail className="size-3.5 text-copper" aria-hidden="true" />{config.email}</a>
                    <span className="inline-flex items-center gap-2"><AtSign className="size-3.5 text-copper" aria-hidden="true" />{config.instagram}</span>
                    <span className="inline-flex items-center gap-2"><MapPin className="size-3.5 text-copper" aria-hidden="true" />{config.addressShort}</span>
                </div>
            </footer>
        </div>
    );
}
