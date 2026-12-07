import { ChevronLeft as ChevronLeftIcon, ChevronRight as ChevronRightIcon } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Skeleton } from '@/components';
import { cn } from '@/utils/cn';

type GalleryProps = {
  images?: readonly string[];
  isLoading: boolean;
  thumbnail?: string;
  title?: string;
};

export default function Gallery({ images, isLoading, thumbnail, title }: GalleryProps) {
  const { t } = useTranslation('product');
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (isLoading) {
    return (
      <div aria-busy="true" className="w-full max-w-xl space-y-3 lg:max-w-none">
        <Skeleton className="aspect-5/4 w-full rounded-xl border border-border/40" />

        <div className="flex gap-3 p-1">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="size-16 shrink-0 rounded-xl border border-border/40 sm:size-18" />
          ))}
        </div>
      </div>
    );
  }

  const galleryImages = images && images.length > 0 ? images : thumbnail ? [thumbnail] : [];
  const activeIndex = selectedIndex < galleryImages.length ? selectedIndex : 0;
  const activeImage = galleryImages[activeIndex];
  const hasMultipleImages = galleryImages.length > 1;

  function handlePreviousImage() {
    setSelectedIndex((current) => (current - 1 + galleryImages.length) % galleryImages.length);
  }

  function handleNextImage() {
    setSelectedIndex((current) => (current + 1) % galleryImages.length);
  }

  return (
    <section aria-label={t('gallery.region')} className="w-full max-w-xl space-y-3 lg:max-w-none">
      <div
        className="relative aspect-5/4 w-full overflow-hidden rounded-xl border border-border/40 bg-radial
          from-surface-raised via-surface-raised/60 to-surface shadow-lg shadow-black/25"
      >
        {activeImage && <img alt={title ?? ''} className="h-full w-full object-contain p-4" src={activeImage} />}

        {hasMultipleImages && (
          <>
            <button
              aria-label={t('gallery.previousImage')}
              className="absolute top-1/2 left-3 grid size-9 -translate-y-1/2 place-items-center rounded-full border
                border-border/40 bg-surface/50 text-text/75 backdrop-blur-xs transition-colors duration-150
                hover:border-accent/60 hover:bg-surface/85 hover:text-accent focus-visible:outline-2
                focus-visible:outline-offset-2 focus-visible:outline-focus"
              onClick={handlePreviousImage}
              type="button"
            >
              <ChevronLeftIcon aria-hidden="true" className="size-5" />
            </button>

            <button
              aria-label={t('gallery.nextImage')}
              className="absolute top-1/2 right-3 grid size-9 -translate-y-1/2 place-items-center rounded-full border
                border-border/40 bg-surface/50 text-text/75 backdrop-blur-xs transition-colors duration-150
                hover:border-accent/60 hover:bg-surface/85 hover:text-accent focus-visible:outline-2
                focus-visible:outline-offset-2 focus-visible:outline-focus"
              onClick={handleNextImage}
              type="button"
            >
              <ChevronRightIcon aria-hidden="true" className="size-5" />
            </button>
          </>
        )}
      </div>

      {galleryImages.length > 0 && (
        <div className="flex gap-3 overflow-x-auto p-1">
          {galleryImages.map((imageUrl, index) => {
            const isSelected = index === activeIndex;

            return (
              <button
                key={`${imageUrl}-${index}`}
                aria-label={t('gallery.selectImage', { index: index + 1, total: galleryImages.length })}
                aria-pressed={isSelected}
                className={cn(
                  `relative size-16 shrink-0 overflow-hidden rounded-xl border p-1.5 transition-[opacity,border-color]
                  duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus
                  sm:size-18`,
                  isSelected
                    ? 'border-2 border-accent bg-selected/40 opacity-100 shadow-sm shadow-accent/20'
                    : 'border-border/30 bg-surface opacity-45 hover:border-border hover:opacity-80',
                )}
                onClick={() => setSelectedIndex(index)}
                type="button"
              >
                <img alt="" className="h-full w-full object-contain" src={imageUrl} />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
