import { Label } from '@/components/ui/label';

export function FormField({ id, label, children, className = '' }) {
    return (
        <div className={`grid gap-2 ${className}`}>
            <Label htmlFor={id}>{label}</Label>
            {children}
        </div>
    );
}
