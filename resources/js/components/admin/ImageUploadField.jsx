import { useRef, useState } from 'react';
import { ImageUp, LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { apiPost } from '@/lib/api';

export function ImageUploadField({ label, path, onUploaded }) {
    const inputRef = useRef(null);
    const [isUploading, setIsUploading] = useState(false);

    const uploadFile = async (event) => {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        const formData = new FormData();
        formData.append('image', file);
        setIsUploading(true);

        try {
            const payload = await apiPost('/api/v1/admin/uploads', formData);
            onUploaded(payload.data.path);
            toast.success('Imagen subida. Recuerda guardar los cambios.');
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsUploading(false);
            event.target.value = '';
        }
    };

    return (
        <div className="grid gap-3">
            <span className="text-sm leading-none font-medium">{label}</span>
            <div className="bg-muted aspect-video overflow-hidden rounded-lg border">
                <img src={path} alt={label} className="size-full object-cover" />
            </div>
            <input
                ref={inputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={uploadFile}
            />
            <Button type="button" variant="outline" disabled={isUploading} onClick={() => inputRef.current?.click()}>
                {isUploading ? <LoaderCircle className="animate-spin" /> : <ImageUp />}
                Cambiar imagen
            </Button>
        </div>
    );
}
