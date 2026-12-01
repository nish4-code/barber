import { useEffect, useState } from 'react';
import { CalendarDays } from 'lucide-react';

export function MobileBookingBar({ onNavigate }) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const bookingSection = document.querySelector('#reservar');
        const hero = document.querySelector('.shop-hero');
        const state = { heroPassed: false, bookingInView: false };

        const refresh = () => setIsVisible(state.heroPassed && !state.bookingInView);

        const heroObserver = new IntersectionObserver(([entry]) => {
            state.heroPassed = !entry.isIntersecting;
            refresh();
        });
        const bookingObserver = new IntersectionObserver(([entry]) => {
            state.bookingInView = entry.isIntersecting;
            refresh();
        });

        if (hero) {
            heroObserver.observe(hero);
        }

        if (bookingSection) {
            bookingObserver.observe(bookingSection);
        }

        return () => {
            heroObserver.disconnect();
            bookingObserver.disconnect();
        };
    }, []);

    return (
        <div
            className={`fixed inset-x-0 bottom-0 z-[35] border-t border-cream/15 bg-ink/95 p-3 backdrop-blur transition-transform duration-300 md:hidden ${
                isVisible ? 'translate-y-0' : 'translate-y-full'
            }`}
        >
            <a
                href="#reservar"
                onClick={(event) => onNavigate(event, '#reservar')}
                className="flex items-center justify-center gap-2.5 bg-copper px-5 py-3.5 text-[13px] font-bold text-[#241512] no-underline"
            >
                <CalendarDays className="size-4" strokeWidth={2} aria-hidden="true" />
                <span>Reservar una silla</span>
            </a>
        </div>
    );
}
