import React, { useCallback, useState } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface ImageUploaderProps {
  label: string;
  description?: string;
  onImageUpload: (base64: string | null) => void;
  className?: string;
  aspectRatio?: "square" | "portrait" | "video";
}

export function ImageUploader({ label, description, onImageUpload, className, aspectRatio = "square" }: ImageUploaderProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setPreview(result);
      onImageUpload(result);
    };
    reader.readAsDataURL(file);
  }, [onImageUpload]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const removeImage = () => {
    setPreview(null);
    onImageUpload(null);
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-sm font-medium text-foreground">{label}</h3>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
        {preview && (
          <Button variant="ghost" size="sm" onClick={removeImage} className="h-8 text-destructive hover:text-destructive hover:bg-destructive/10">
            <X className="w-4 h-4 mr-1" />
            移除
          </Button>
        )}
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={cn(
          "relative group border-2 border-dashed rounded-xl transition-all duration-200 overflow-hidden",
          isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/20 hover:border-primary/50",
          preview ? "border-solid" : "bg-muted/30",
          aspectRatio === "square" && "aspect-square",
          aspectRatio === "portrait" && "aspect-[3/4]",
          aspectRatio === "video" && "aspect-video"
        )}
      >
        {preview ? (
          <img src={preview} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        ) : (
          <label className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer">
            <div className="p-3 rounded-full bg-background shadow-sm mb-3 group-hover:scale-110 transition-transform">
              <Upload className="w-5 h-5 text-muted-foreground" />
            </div>
            <span className="text-sm font-medium text-muted-foreground">點擊或拖拽上傳</span>
            <input type="file" className="hidden" onChange={onChange} accept="image/*" />
          </label>
        )}
      </div>
    </div>
  );
}
