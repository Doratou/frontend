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

const IDEAL_COLUMN_WIDTH = 200;
const COLUMN_GAP = 14;
const MAX_COLUMNS = 6;
const MIN_COLUMNS = 2;
const COMPACT_MAX_COLUMN_WIDTH = 225;
/**
 * Tolerance when comparing normalized column heights.
 * Prevents tiny aspect-ratio differences from scattering items across random
 * columns and leaving mid-row holes, while still packing under genuinely tall pins.
 */
const HEIGHT_EPSILON = 0.08;
const CARD_GAP_UNIT = 0.06;
const MIN_CLAMPED_RATIO = 0.55;
const MAX_CLAMPED_RATIO = 1.9;

function getMaxColumnCount(width: number): number {
  if (width <= 0) return 4;
  const computed = Math.floor(
    (width + COLUMN_GAP) / (IDEAL_COLUMN_WIDTH + COLUMN_GAP),
  );
  return Math.max(MIN_COLUMNS, Math.min(MAX_COLUMNS, computed));
}

export function PinterestMasonry({
  photos,
  onSelectPhoto,
  onDownloadPhoto,
}: PinterestMasonryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [maxColumns, setMaxColumns] = useState(() =>
    typeof window !== 'undefined'
      ? getMaxColumnCount(window.innerWidth * 0.8)
      : 4,
  );
  const [aspectRatios, setAspectRatios] = useState<Record<string, number>>({});

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const updateWidth = (width: number) => {
      if (width > 0) {
        const next = getMaxColumnCount(width);
        setMaxColumns((prev) => (prev === next ? prev : next));
      }
    };
    updateWidth(node.clientWidth);
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width) updateWidth(width);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Never create empty trailing columns when there are fewer photos than maxColumns.
  const columnCount = Math.max(1, Math.min(maxColumns, photos.length));

  // Pinterest Gestalt shortest-column-first distribution with reading-order tie-breaking.
  const columns = useMemo(() => {
    const cols: Array<Array<{ photo: GalleryPhoto; index: number }>> =
      Array.from({ length: columnCount }, () => []);
    const heights = new Array<number>(columnCount).fill(0);

    photos.forEach((photo, index) => {
      let shortestIdx = 0;
      let shortestHeight = heights[0] ?? 0;

      for (let i = 1; i < columnCount; i++) {
        const h = heights[i] ?? 0;
        if (h < shortestHeight - HEIGHT_EPSILON) {
          shortestHeight = h;
          shortestIdx = i;
        }
      }

      cols[shortestIdx]?.push({ photo, index });
      const rawRatio = aspectRatios[photo.id] ?? 1.25;
      const clampedRatio = Math.max(
        MIN_CLAMPED_RATIO,
        Math.min(MAX_CLAMPED_RATIO, rawRatio),
      );
      heights[shortestIdx] =
        (heights[shortestIdx] ?? 0) + 1 / clampedRatio + CARD_GAP_UNIT;
    });

    return cols;
  }, [aspectRatios, columnCount, photos]);

  const handleImageLoad = useCallback(
    (photoId: string, naturalWidth: number, naturalHeight: number) => {
      if (!naturalWidth || !naturalHeight) return;
      const ratio = naturalWidth / naturalHeight;
      setAspectRatios((prev) => {
        const current = prev[photoId];
        if (current !== undefined && Math.abs(current - ratio) < 0.01) {
          return prev;
        }
        return { ...prev, [photoId]: ratio };
      });
    },
    [],
  );

  // When fewer photos exist than maxColumns, cap container width so cards stay compact instead of stretching huge.
  const constrainedMaxWidth =
    photos.length > 0 && photos.length < maxColumns
      ? columnCount * COMPACT_MAX_COLUMN_WIDTH + (columnCount - 1) * COLUMN_GAP
      : undefined;

  return (
    <div ref={containerRef} dir="ltr" className="w-full">
      <div
        className="flex items-start gap-3 sm:gap-4"
        style={
          constrainedMaxWidth ? { maxWidth: constrainedMaxWidth } : undefined
        }
      >
        {columns.map((column, colIndex) => (
          <div
            key={colIndex}
            className="flex min-w-0 flex-1 flex-col gap-3 sm:gap-4"
          >
            {column.map(({ photo, index }) => {
              const loaded = aspectRatios[photo.id] !== undefined;
              return (
                <div
                  key={photo.id}
                  dir="rtl"
                  className="group relative overflow-hidden rounded-2xl bg-muted/40 shadow-2xs transition-shadow duration-200 hover:shadow-md"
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
                          photo.id,
                          event.currentTarget.naturalWidth,
                          event.currentTarget.naturalHeight,
                        )
                      }
                      className={cn(
                        'block h-auto w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none',
                        !loaded && 'min-h-36',
                      )}
                    />
                  </button>

                  <div
                    className="pointer-events-none absolute inset-0 flex items-end p-3 opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none"
                    style={{ backgroundImage: GALLERY_OVERLAY_GRADIENT }}
                  >
                    <span className="w-full truncate pe-12 text-caption font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
                      <bdi>{photo.title}</bdi>
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label={`دانلود ${photo.title}`}
                    onClick={() => onDownloadPhoto(photo)}
                    className={cn(
                      'absolute end-2.5 bottom-2.5 z-10 grid size-9 cursor-pointer place-items-center rounded-full bg-card/95 text-foreground shadow-sm transition-all duration-200 hover:scale-105 hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70',
                      'opacity-100 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100 motion-reduce:transition-none',
                    )}
                  >
                    <Download className="size-4" />
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
