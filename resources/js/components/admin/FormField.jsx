import { Label } from '@/components/ui/label';

export function FormField({ id, label, hint, children, className = '' }) {
    return (
        <div className={`grid gap-2 ${className}`}>
            <Label htmlFor={id}>{label}</Label>
            {children}
            {hint && <span className="text-muted-foreground text-xs">{hint}</span>}
        </div>
    );
}
