import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { GALLERY_OVERLAY_GRADIENT } from '@/features/gallery/styles';
import type { GalleryPhoto } from '@/features/gallery/types';
import { cn } from '@/lib/utils';

interface PinterestMasonryProps {
  photos: GalleryPhoto[];
  onSelectPhoto: (index: number) => void;
  onDownloadPhoto: (photo: GalleryPhoto) => void;
}

function getColumnCount(width: number): number {
  if (width >= 1120) return 5;
  if (width >= 820) return 4;
  if (width >= 520) return 3;
  return 2;
}

export function PinterestMasonry({
  photos,
  onSelectPhoto,
  onDownloadPhoto,
}: PinterestMasonryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [columnCount, setColumnCount] = useState(() =>
    typeof window !== 'undefined'
      ? getColumnCount(window.innerWidth * 0.85)
      : 4,
  );
  const [aspectRatios, setAspectRatios] = useState<Record<string, number>>({});

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width && width > 0) {
        const next = getColumnCount(width);
        setColumnCount((prev) => (prev === next ? prev : next));
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Shortest-column-first distribution (Pinterest Gestalt algorithm)
  const columns = useMemo(() => {
    const cols: Array<Array<{ photo: GalleryPhoto; index: number }>> =
      Array.from({ length: columnCount }, () => []);
    const heights = new Array<number>(columnCount).fill(0);

    photos.forEach((photo, index) => {
      let shortestIdx = 0;
      for (let i = 1; i < columnCount; i++) {
        if ((heights[i] ?? 0) < (heights[shortestIdx] ?? 0)) {
          shortestIdx = i;
        }
      }
      cols[shortestIdx]?.push({ photo, index });
      const ratio = aspectRatios[photo.url] ?? 1;
      heights[shortestIdx] = (heights[shortestIdx] ?? 0) + 1 / ratio + 0.08;
    });

    return cols;
  }, [aspectRatios, columnCount, photos]);

  const handleImageLoad = useCallback(
    (url: string, naturalWidth: number, naturalHeight: number) => {
      if (!naturalWidth || !naturalHeight) return;
      const ratio = naturalWidth / naturalHeight;
      setAspectRatios((prev) => {
        const current = prev[url];
        if (current !== undefined && Math.abs(current - ratio) < 0.01) {
          return prev;
        }
        return { ...prev, [url]: ratio };
      });
    },
    [],
  );

  return (
    <div ref={containerRef} className="flex items-start gap-3 sm:gap-4">
      {columns.map((column, colIndex) => (
        <div
          key={colIndex}
          className="flex min-w-0 flex-1 flex-col gap-3 sm:gap-4"
        >
          {column.map(({ photo, index }) => (
            <div
              key={photo.id}
              className="group relative overflow-hidden rounded-2xl bg-muted/40"
            >
              <button
                type="button"
                aria-label={`نمایش ${photo.title}`}
                onClick={() => onSelectPhoto(index)}
                className="block w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70"
              >
                <img
                  src={photo.url}
                  alt={photo.title}
                  loading="lazy"
                  decoding="async"
                  onLoad={(event) =>
                    handleImageLoad(
                      photo.url,
                      event.currentTarget.naturalWidth,
                      event.currentTarget.naturalHeight,
                    )
                  }
                  className="block h-auto w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none"
                />
              </button>

              <div
                className="pointer-events-none absolute inset-0 flex items-end p-3 opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none"
                style={{ backgroundImage: GALLERY_OVERLAY_GRADIENT }}
              >
                <span className="truncate pe-11 text-caption font-medium text-white">
                  <bdi>{photo.title}</bdi>
                </span>
              </div>

              <button
                type="button"
                aria-label={`دانلود ${photo.title}`}
                onClick={() => onDownloadPhoto(photo)}
                className={cn(
                  'absolute end-2.5 bottom-2.5 z-10 grid size-10 cursor-pointer place-items-center rounded-full bg-card/95 text-foreground shadow-sm transition-all duration-200 hover:scale-105 hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70 sm:size-9',
                  'opacity-100 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100 motion-reduce:transition-none',
                )}
              >
                <Download className="size-4" />
              </button>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
