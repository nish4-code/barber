import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, Sparkle, X } from 'lucide-react';

export function ShopNavbar({ config, isMenuOpen, onToggleMenu, onNavigate }) {
    const [hasScrolled, setHasScrolled] = useState(false);

    useEffect(() => {
        const updateScrollState = () => setHasScrolled(window.scrollY > 24);

        updateScrollState();
        window.addEventListener('scroll', updateScrollState, { passive: true });

        return () => window.removeEventListener('scroll', updateScrollState);
    }, []);

    const hasSolidBackground = hasScrolled || isMenuOpen;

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
                    onClick={(event) => onNavigate(event, '#inicio')}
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
                    {config.navLinks.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            onClick={(event) => onNavigate(event, link.href)}
                            className="font-mono text-[13px] tracking-[0.08em] text-cream no-underline opacity-75 transition-opacity duration-200 hover:opacity-100 md:text-[11px]"
                        >
                            {link.label}
                        </a>
                    ))}
                </nav>

                <div className="ml-auto mr-4 flex items-center gap-[26px] md:ml-0 md:mr-0">
                    <span className="hidden font-mono text-[11px] tracking-[0.08em] text-cream lg:inline">
                        {config.hours}
                    </span>
                    <a
                        href="#reservar"
                        onClick={(event) => onNavigate(event, '#reservar')}
                        className="inline-flex items-center gap-1.5 bg-copper px-3 py-2 font-mono text-[10px] font-medium tracking-[0.08em] text-[#241512] no-underline transition-colors duration-200 hover:bg-copper-hover md:px-4 md:py-2.5 md:text-[11px]"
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
