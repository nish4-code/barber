import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, ImageUp, LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { apiPost } from '@/lib/api';

export function ImageUploadField({ label, path, onUploaded }) {
    const inputRef = useRef(null);
    const [isUploading, setIsUploading] = useState(false);
    const [localPreview, setLocalPreview] = useState('');
    const [hasLoadError, setHasLoadError] = useState(false);

    useEffect(() => {
        setHasLoadError(false);
    }, [path, localPreview]);

    useEffect(() => {
        return () => {
            if (localPreview) {
                URL.revokeObjectURL(localPreview);
            }
        };
    }, [localPreview]);

    const uploadFile = async (event) => {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        const previewUrl = URL.createObjectURL(file);
        setLocalPreview(previewUrl);
        setHasLoadError(false);

        const formData = new FormData();
        formData.append('image', file);
        setIsUploading(true);

        try {
            const payload = await apiPost('/api/v1/admin/uploads', formData);
            onUploaded(payload.data.path);
            toast.success('Imagen subida. Recuerda guardar los cambios.');
        } catch (error) {
            setLocalPreview('');
            toast.error(error.message);
        } finally {
            setIsUploading(false);
            event.target.value = '';
        }
    };

    const previewSrc = localPreview || path;

    return (
        <div className="grid gap-3">
            {label && <span className="text-sm leading-none font-medium">{label}</span>}
            <div className="bg-muted flex aspect-video items-center justify-center overflow-hidden rounded-lg border">
                {previewSrc && !hasLoadError ? (
                    <img
                        src={previewSrc}
                        alt={label || 'Vista previa'}
                        onError={() => setHasLoadError(true)}
                        className="size-full object-cover"
                    />
                ) : (
                    <div className="text-muted-foreground flex flex-col items-center gap-1.5 text-xs">
                        <ImageIcon className="size-6 opacity-50" />
                        <span>Sin vista previa disponible</span>
                    </div>
                )}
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
