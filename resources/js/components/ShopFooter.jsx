import { Sparkle } from 'lucide-react';

export function ShopFooter({ config }) {
    return (
        <footer className="relative mx-auto block max-w-[1480px] border-t border-cream/20 px-4 pt-[35px] pb-[75px] md:grid md:grid-cols-3 md:gap-[35px] md:px-6 lg:px-8 md:pt-[47px] md:pb-[25px]">
            <div className="flex items-center gap-[9px] font-display text-[15px] leading-[0.8] font-bold tracking-[-0.02em] text-cream">
                <Sparkle className="size-[18px] shrink-0 fill-copper text-copper" strokeWidth={1.5} aria-hidden="true" />
                <span>
                    <span>{config.brandTop}</span>
                    <br />
                    <em className="font-display not-italic text-copper">{config.brandBottom}</em>
                </span>
            </div>

            <div className="mt-[35px] md:mt-0">
                <span className="block font-sans text-[12px] font-medium tracking-[0.06em] text-copper uppercase">
                    VEN A VERNOS
                </span>
                <p className="mt-[15px] text-[12px] leading-[1.7] text-stone-muted">
                    {config.addressLines.map((line, index) => (
                        <span key={line}>
                            {line}
                            {index < config.addressLines.length - 1 && <br />}
                        </span>
                    ))}
                </p>
            </div>

            <div className="mt-[35px] md:mt-0">
                <span className="block font-sans text-[12px] font-medium tracking-[0.06em] text-copper uppercase">
                    SIGUE EL CORTE
                </span>
                <p className="mt-[15px] text-[12px] leading-[1.7] text-stone-muted">
                    <span>{config.instagram}</span>
                    <br />
                    <span>{config.email}</span>
                </p>
            </div>

            <span className="absolute bottom-[25px] left-4 font-sans text-[11px] font-medium text-stone-faint md:right-[35px] md:left-auto">
                © {config.brandFull} {config.year}
            </span>
        </footer>
    );
}
