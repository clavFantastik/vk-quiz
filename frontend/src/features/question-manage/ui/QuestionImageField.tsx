'use client';

import { useState, useRef } from 'react';
import { useFormContext } from 'react-hook-form';
import { Upload, ImageIcon, Maximize2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { ImageLightbox } from '@/shared/ui/image-lightbox';
import { IMAGE_BASE_URL } from '@/shared/config/api';
import { uploadImage } from '../model/api';
import { QuestionWithAnswersFormData } from '../model/schemas';
import { QuestionImageFieldProps } from '../model/types';

export function QuestionImageField({ onError }: QuestionImageFieldProps) {
  const { watch, setValue } = useFormContext<QuestionWithAnswersFormData>();
  const [isUploading, setIsUploading] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageUrl = watch('imageUrl');

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const url = await uploadImage(file);
      setValue('imageUrl', url);
    } catch {
      onError('Ошибка загрузки изображения');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
        >
          {isUploading ? (
            <>Загрузка...</>
          ) : (
            <>
              <Upload className="h-4 w-4 mr-2" />
              Загрузить
            </>
          )}
        </Button>
        {imageUrl && <span className="text-xs text-green-600">Изображение загружено</span>}
      </div>
      {imageUrl ? (
        <div className="relative w-48 h-32 rounded-lg overflow-hidden border group">
          <img
            src={`${IMAGE_BASE_URL}${imageUrl}`}
            alt="Изображение вопроса"
            className="w-full h-full object-contain"
          />
          <button
            type="button"
            className="absolute bottom-1.5 right-1.5 p-1.5 rounded-lg bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => setLightboxSrc(`${IMAGE_BASE_URL}${imageUrl}`)}
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="w-48 h-32 rounded-lg border border-dashed flex items-center justify-center bg-slate-50">
          <ImageIcon className="h-8 w-8 text-slate-400" />
        </div>
      )}
      {lightboxSrc && (
        <ImageLightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
      )}
    </div>
  );
}
