export function QuoteSection({ config }) {
    if (!config.quote) {
        return null;
    }

    return (
        <section className="mx-auto max-w-[1480px] px-4 pt-[15px] pb-[110px] text-center md:px-6 lg:px-8 md:pt-[35px] md:pb-[175px]">
            <span className="reveal-heading block font-mono text-[11px] tracking-[0.12em] text-copper uppercase">
                DICEN DE NOSOTROS
            </span>
            <blockquote className="mx-auto mt-[34px] mb-[24px] max-w-[780px] font-sans text-[31px] leading-[1.05] tracking-[-0.04em] text-cream md:text-[43px]">
                {config.quote}
            </blockquote>
            <span className="font-mono text-[11px] tracking-[0.1em] text-stone-muted">
                {config.quoteBy}
            </span>
        </section>
    );
}
