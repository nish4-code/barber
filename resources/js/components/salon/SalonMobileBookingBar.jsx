import { useEffect, useState } from 'react';
import { CalendarDays } from 'lucide-react';

export function SalonMobileBookingBar({ onNavigate }) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const bookingSection = document.querySelector('#reservar');
        const hero = document.querySelector('.salon-hero');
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
            className={`fixed inset-x-0 bottom-0 z-[35] border-t border-cream/10 bg-ink/90 p-3 backdrop-blur-md transition-transform duration-300 md:hidden ${
                isVisible ? 'translate-y-0' : 'translate-y-full'
            }`}
        >
            <a
                href="#reservar"
                onClick={(event) => onNavigate(event, '#reservar')}
                className="flex items-center justify-center gap-2.5 rounded-full bg-copper px-5 py-3.5 font-sans text-[13px] font-medium text-on-accent no-underline"
            >
                <CalendarDays className="size-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Reservar cita</span>
            </a>
        </div>
    );
}
