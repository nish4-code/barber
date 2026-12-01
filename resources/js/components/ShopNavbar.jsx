import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, Sparkle, X } from 'lucide-react';

export function ShopNavbar({ config, isMenuOpen, onToggleMenu, onNavigate }) {
    const [hasScrolled, setHasScrolled] = useState(false);
    const [activeHref, setActiveHref] = useState('');

    useEffect(() => {
        const anchorLinks = config.navLinks.filter((link) => link.href.startsWith('#'));

        const resolveActiveSection = () => {
            setHasScrolled(window.scrollY > 24);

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
            className={`shop-nav fixed inset-x-0 top-0 z-40 text-cream transition-all duration-300 ${
                hasSolidBackground
                    ? 'border-b border-cream/10 bg-ink/85 py-3 backdrop-blur-md md:py-3.5'
                    : 'border-b border-transparent bg-transparent py-5 md:py-7'
            }`}
        >
            <div className="mx-auto flex max-w-[1480px] items-center justify-between px-4 md:px-6 lg:px-8">
                <a
                    href="#inicio"
                    onClick={(event) => handleLinkClick(event, '#inicio')}
                    className="flex items-center gap-[9px] font-display text-[15px] leading-[0.8] font-bold tracking-[-0.02em] text-inherit no-underline"
                >
                    <Sparkle className="size-[18px] shrink-0 fill-copper text-copper" strokeWidth={1.5} aria-hidden="true" />
                    <span>
                        <span>{config.brandTop}</span>
                        <br />
                        <em className="font-display not-italic text-copper">{config.brandBottom}</em>
                    </span>
                </a>

                <nav
                    className={`${
                        isMenuOpen
                            ? 'absolute inset-x-0 top-full flex flex-col gap-[18px] border-b border-cream/10 bg-ink/98 px-4 py-6'
                            : 'hidden'
                    } md:static md:ml-[60px] md:flex md:flex-row md:gap-[33px] md:border-0 md:bg-transparent md:p-0`}
                >
                    {config.navLinks.map((link) => {
                        const isActive = activeHref === link.href;

                        return (
                            <a
                                key={link.href}
                                href={link.href}
                                aria-current={isActive ? 'location' : undefined}
                                onClick={(event) => handleLinkClick(event, link.href)}
                                className={`relative w-fit pb-1 font-sans text-[14px] font-medium tracking-[0.03em] no-underline transition-colors duration-200 after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:origin-left after:bg-copper after:transition-transform after:duration-200 md:text-[13px] ${
                                    isActive
                                        ? 'text-copper opacity-100 after:scale-x-100'
                                        : 'text-cream opacity-70 hover:opacity-100 after:scale-x-0'
                                }`}
                            >
                                {link.label}
                            </a>
                        );
                    })}
                </nav>

                <div className="ml-auto mr-4 flex items-center gap-[26px] md:ml-0 md:mr-0">
                    <span className="hidden font-sans text-[12px] font-medium tracking-[0.03em] text-cream lg:inline">
                        {config.hours}
                    </span>
                    <a
                        href="#reservar"
                        onClick={(event) => handleLinkClick(event, '#reservar')}
                        className="inline-flex items-center gap-1.5 bg-copper px-3 py-2 font-sans text-[11px] font-medium font-medium tracking-[0.03em] text-[#241512] no-underline transition-colors duration-200 hover:bg-copper-hover md:px-4 md:py-2.5 md:text-[13px]"
                    >
                        <span>Reservar una silla</span>
                        <ArrowUpRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                </div>

                <button
                    type="button"
                    onClick={onToggleMenu}
                    aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                    aria-expanded={isMenuOpen}
                    className="flex size-7 cursor-pointer items-center justify-center border-0 bg-transparent text-cream md:hidden"
                >
                    {isMenuOpen ? (
                        <X className="size-5" strokeWidth={1.6} aria-hidden="true" />
                    ) : (
                        <Menu className="size-5" strokeWidth={1.6} aria-hidden="true" />
                    )}
                </button>
            </div>
        </header>
    );
}
