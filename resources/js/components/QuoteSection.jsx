export function QuoteSection({ config }) {
    return (
        <section className="mx-auto max-w-[1150px] px-[18px] pt-[15px] pb-[110px] text-center md:px-[35px] md:pt-[35px] md:pb-[175px]">
            <span className="reveal-heading block font-mono text-[9px] tracking-[0.18em] text-copper uppercase">
                DICEN DE NOSOTROS
            </span>
            <blockquote className="mx-auto mt-[34px] mb-[24px] max-w-[780px] font-serif text-[31px] leading-[1.05] italic tracking-[-0.04em] text-cream md:text-[43px]">
                {config.quote}
            </blockquote>
            <span className="font-mono text-[9px] tracking-[0.14em] text-stone-muted">
                {config.quoteBy}
            </span>
        </section>
    );
}
