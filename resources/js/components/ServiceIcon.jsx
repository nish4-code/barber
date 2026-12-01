import { CircleDashed, Contrast, Scissors, Sparkle } from 'lucide-react';

const iconMap = {
    scissors: Scissors,
    contrast: Contrast,
    'circle-dashed': CircleDashed,
    sparkle: Sparkle,
};

export function ServiceIcon({ name, className = 'size-[18px]' }) {
    const IconComponent = iconMap[name] ?? Sparkle;

    return <IconComponent className={className} strokeWidth={1.6} aria-hidden="true" />;
}
