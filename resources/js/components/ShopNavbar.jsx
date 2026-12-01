import { ArrowUpRight, Menu, Sparkle, X } from 'lucide-react';

export function ShopNavbar({ config, isMenuOpen, onToggleMenu, onNavigate }) {
    const handleAnchorClick = (event, href) => {
        onNavigate(event, href);
    };

    return (
        <header
            className={`shop-nav absolute inset-x-0 top-0 z-20 flex items-center justify-between px-[18px] py-[20px] text-cream md:px-[42px] md:py-[27px] ${
                isMenuOpen ? 'bg-ink/95 items-start md:bg-transparent md:items-center' : ''
            }`}
        >
            <a
                href="#inicio"
                onClick={(event) => handleAnchorClick(event, '#inicio')}
                className="flex items-center gap-[9px] font-display text-[15px] leading-[0.8] font-bold tracking-[-0.05em] text-inherit no-underline"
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
                        ? 'absolute inset-x-[18px] top-[67px] flex flex-col gap-[18px] border-t border-cream/20 bg-ink/98 py-[22px]'
                        : 'hidden'
                } md:static md:ml-[90px] md:flex md:flex-row md:gap-[33px] md:border-0 md:bg-transparent md:py-0`}
            >
                {config.navLinks.map((link) => (
                    <a
                        key={link.href}
                        href={link.href}
                        onClick={(event) => handleAnchorClick(event, link.href)}
                        className="font-mono text-[13px] tracking-[0.08em] text-cream no-underline opacity-75 transition-opacity duration-200 hover:opacity-100 md:text-[10px]"
                    >
                        {link.label}
                    </a>
                ))}
            </nav>

            <div
                className={`${
                    isMenuOpen ? 'hidden md:flex' : 'flex'
                } ml-auto mr-4 items-center gap-[26px] md:ml-0 md:mr-0`}
            >
                <span className="hidden font-mono text-[10px] tracking-[0.08em] text-cream md:inline">
                    {config.hours}
                </span>
                <a
                    href="#reservar"
                    onClick={(event) => handleAnchorClick(event, '#reservar')}
                    className="inline-flex items-center gap-1.5 border-b border-copper pb-[5px] font-mono text-[8px] tracking-[0.08em] text-copper no-underline transition-colors duration-200 hover:text-copper-hover md:text-[10px]"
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
        </header>
    );
}
