import { useEffect, useState } from 'react';
import { ArrowUpRight, Flower2, Menu, X } from 'lucide-react';

export function SalonNavbar({ config, isMenuOpen, onToggleMenu, onNavigate }) {
    const [hasScrolled, setHasScrolled] = useState(false);
    const [activeHref, setActiveHref] = useState('');

    useEffect(() => {
        const anchorLinks = config.navLinks.filter((link) => link.href.startsWith('#'));

        const resolveActiveSection = () => {
            setHasScrolled(window.scrollY > 20);

            const sections = anchorLinks
                .map((link) => ({
                    href: link.href,
                    element: document.querySelector(link.href),
                }))
                .filter((entry) => entry.element !== null);

            if (sections.length === 0) {
                setActiveHref('');
                return;
            }

            const triggerLine = Math.min(window.innerHeight * 0.35, 280);
            const isAtBottom =
                window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;

            if (isAtBottom) {
                setActiveHref(sections[sections.length - 1].href);
                return;
            }

            let currentHref = '';

            for (const section of sections) {
                if (section.element.getBoundingClientRect().top <= triggerLine) {
                    currentHref = section.href;
                }
            }

            setActiveHref(currentHref);
        };

        resolveActiveSection();
        window.addEventListener('scroll', resolveActiveSection, { passive: true });
        window.addEventListener('resize', resolveActiveSection, { passive: true });

        return () => {
            window.removeEventListener('scroll', resolveActiveSection);
            window.removeEventListener('resize', resolveActiveSection);
        };
    }, [config.navLinks]);

    const hasSolidBackground = hasScrolled || isMenuOpen;

    const handleLinkClick = (event, href) => {
        if (href.startsWith('#')) {
            setActiveHref(href === '#inicio' ? '' : href);
        }

        onNavigate(event, href);
    };

    return (
        <header
            className={`salon-nav fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
                hasSolidBackground
                    ? 'border-b border-cream/10 bg-ink/85 py-3 backdrop-blur-xl'
                    : 'border-b border-transparent bg-transparent py-5 md:py-7'
            }`}
        >
            <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-4 md:px-8">
                <a
                    href="#inicio"
                    onClick={(event) => handleLinkClick(event, '#inicio')}
                    className="flex items-center gap-3 font-display text-[23px] leading-none font-semibold tracking-[-0.01em] text-cream no-underline"
                >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-copper/30 bg-copper/10 text-copper">
                        <Flower2 className="size-4" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span>
                        {config.brandTop} <em className="not-italic text-copper">{config.brandBottom}</em>
                    </span>
                </a>

                <nav
                    className={`${
                        isMenuOpen
                            ? 'absolute inset-x-3 top-[calc(100%+10px)] flex flex-col gap-1 rounded-[28px] border border-cream/10 bg-surface p-4 shadow-[0_24px_60px_rgba(51,39,45,0.16)]'
                            : 'hidden'
                    } md:static md:ml-auto md:flex md:flex-row md:items-center md:gap-8 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
                >
                    {config.navLinks.map((link) => {
                        const isActive = activeHref === link.href;

                        return (
                            <a
                                key={link.href}
                                href={link.href}
                                aria-current={isActive ? 'location' : undefined}
                                onClick={(event) => handleLinkClick(event, link.href)}
                                className={`rounded-full px-3 py-2 font-sans text-[11px] font-medium tracking-[0.18em] uppercase no-underline transition-colors duration-200 md:px-0 md:py-0 ${
                                    isActive ? 'text-copper' : 'text-cream/70 hover:text-copper'
                                }`}
                            >
                                {link.label}
                            </a>
                        );
                    })}
                    <a
                        href="#reservar"
                        onClick={(event) => handleLinkClick(event, '#reservar')}
                        className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-copper px-5 py-3 text-[11px] font-medium tracking-[0.16em] text-on-accent uppercase no-underline transition-colors duration-200 hover:bg-copper-hover md:hidden"
                    >
                        Reservar cita
                    </a>
                </nav>

                <div className="flex items-center gap-4">
                    <span className="hidden font-sans text-[10px] font-medium tracking-[0.2em] text-stone-muted uppercase lg:inline">
                        {config.hours}
                    </span>
                    <a
                        href="#reservar"
                        onClick={(event) => handleLinkClick(event, '#reservar')}
                        className="hidden items-center gap-2 rounded-full bg-copper px-5 py-2.5 text-[12px] font-medium tracking-[0.02em] text-on-accent no-underline transition-colors duration-200 hover:bg-copper-hover sm:inline-flex"
                    >
                        <span>Reservar cita</span>
                        <ArrowUpRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                    <button
                        type="button"
                        onClick={onToggleMenu}
                        aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                        aria-expanded={isMenuOpen}
                        className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-cream/15 bg-transparent text-cream md:hidden"
                    >
                        {isMenuOpen ? (
                            <X className="size-4" strokeWidth={1.6} aria-hidden="true" />
                        ) : (
                            <Menu className="size-4" strokeWidth={1.6} aria-hidden="true" />
                        )}
                    </button>
                </div>
            </div>
        </header>
    );
}
