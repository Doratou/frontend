import { transitionView } from '@/lib/view-transition';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { GALLERY_OVERLAY_GRADIENT } from '@/features/gallery/styles';
import type { GalleryMedia } from '@/features/gallery/types';
import { cn } from '@/lib/utils';
import { GalleryThumbnail } from './GalleryThumbnail';

interface PinterestMasonryProps {
  media: GalleryMedia[];
  onSelectMedia: (index: number) => void;
  onDownloadMedia: (media: GalleryMedia) => void;
}

const IDEAL_COLUMN_WIDTH = 200;
const COLUMN_GAP = 14;
const MAX_COLUMNS = 6;
const MIN_COLUMNS = 2;
const COMPACT_MAX_COLUMN_WIDTH = 225;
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

function clampRatio(ratio: number): number {
  return Math.max(MIN_CLAMPED_RATIO, Math.min(MAX_CLAMPED_RATIO, ratio));
}

function getKnownDisplayRatio(item: GalleryMedia): number | null {
  if (!item.width || !item.height) return null;
  const isQuarterTurn = item.rotation === 90 || item.rotation === 270;
  const effectiveW = isQuarterTurn ? item.height : item.width;
  const effectiveH = isQuarterTurn ? item.width : item.height;
  return effectiveW / effectiveH;
}

export function PinterestMasonry({
  media,
  onSelectMedia,
  onDownloadMedia,
}: PinterestMasonryProps) {
  'use memo';

  const containerRef = useRef<HTMLDivElement>(null);
  const [maxColumns, setMaxColumns] = useState(() =>
    typeof window !== 'undefined'
      ? getMaxColumnCount(window.innerWidth * 0.8)
      : 4,
  );
  const [loadedRatios, setLoadedRatios] = useState<Record<string, number>>({});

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

  const columnCount = Math.max(1, Math.min(maxColumns, media.length));

  const columns = useMemo(() => {
    const cols: Array<
      Array<{ item: GalleryMedia; index: number; ratio: number }>
    > = Array.from({ length: columnCount }, () => []);
    const heights = new Array<number>(columnCount).fill(0);

    media.forEach((item, index) => {
      let shortestIdx = 0;
      let shortestHeight = heights[0] ?? 0;

      for (let i = 1; i < columnCount; i++) {
        const h = heights[i] ?? 0;
        if (h < shortestHeight - HEIGHT_EPSILON) {
          shortestHeight = h;
          shortestIdx = i;
        }
      }

      const rawRatio =
        getKnownDisplayRatio(item) ?? loadedRatios[item.id] ?? 1.25;
      const ratio = clampRatio(rawRatio);

      cols[shortestIdx]?.push({ item, index, ratio });
      heights[shortestIdx] =
        (heights[shortestIdx] ?? 0) + 1 / ratio + CARD_GAP_UNIT;
    });

    return cols;
  }, [columnCount, loadedRatios, media]);

  const handleImageLoad = useCallback(
    (item: GalleryMedia, naturalWidth: number, naturalHeight: number) => {
      if (!naturalWidth || !naturalHeight || getKnownDisplayRatio(item)) return;
      const isQuarterTurn = item.rotation === 90 || item.rotation === 270;
      const effectiveW = isQuarterTurn ? naturalHeight : naturalWidth;
      const effectiveH = isQuarterTurn ? naturalWidth : naturalHeight;
      const ratio = effectiveW / effectiveH;
      setLoadedRatios((prev) => {
        const current = prev[item.id];
        if (current !== undefined && Math.abs(current - ratio) < 0.01) {
          return prev;
        }
        return { ...prev, [item.id]: ratio };
      });
    },
    [],
  );

  const constrainedMaxWidth =
    media.length > 0 && media.length < maxColumns
      ? columnCount * COMPACT_MAX_COLUMN_WIDTH + (columnCount - 1) * COLUMN_GAP
      : undefined;

  return (
    <div ref={containerRef} className="w-full">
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
            {column.map(({ item, index, ratio }) => (
              <MasonryCard
                key={item.id}
                item={item}
                index={index}
                ratio={ratio}
                onSelectMedia={onSelectMedia}
                onDownloadMedia={onDownloadMedia}
                onImageLoad={handleImageLoad}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

interface MasonryCardProps {
  item: GalleryMedia;
  index: number;
  ratio: number;
  onSelectMedia: (index: number) => void;
  onDownloadMedia: (media: GalleryMedia) => void;
  onImageLoad: (item: GalleryMedia, width: number, height: number) => void;
}

const MasonryCard = memo(function MasonryCard({
  item,
  index,
  ratio,
  onSelectMedia,
  onDownloadMedia,
  onImageLoad,
}: MasonryCardProps) {
  const thumbSrc =
    item.previewUrl ?? (item.kind === 'IMAGE' ? item.accessUrl : null);

  const fallbackIds = useMemo(
    () => [
      item.previewAttachmentId,
      item.kind === 'IMAGE' ? item.attachmentId : null,
    ],
    [item.previewAttachmentId, item.kind, item.attachmentId],
  );

  const handleLoad = useCallback(
    (w: number, h: number) => onImageLoad(item, w, h),
    [item, onImageLoad],
  );

  return (
    <div className="group relative overflow-hidden rounded-2xl bg-muted/40 shadow-2xs transition-shadow duration-200 hover:shadow-md">
      <button
        type="button"
        aria-label={`نمایش ${item.title}`}
        onClick={(event) =>
          transitionView(
            () => onSelectMedia(index),
            item.kind === 'IMAGE' ? event.currentTarget : undefined,
          )
        }
        style={{ aspectRatio: String(ratio) }}
        className="relative block w-full cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70"
      >
        <GalleryThumbnail
          src={thumbSrc}
          fallbackAttachmentIds={fallbackIds}
          alt={item.title}
          kind={item.kind}
          rotation={item.rotation}
          durationMs={item.durationMs}
          onImageLoad={handleLoad}
          className="absolute inset-0"
          imgClassName="transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none"
        />
      </button>

      <div
        className="pointer-events-none absolute inset-0 flex items-end p-3 opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none"
        style={{ backgroundImage: GALLERY_OVERLAY_GRADIENT }}
      >
        <span className="w-full truncate pe-12 text-caption font-medium text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
          <bdi>{item.title}</bdi>
        </span>
      </div>

      <button
        type="button"
        aria-label={`دانلود ${item.title}`}
        onClick={() => onDownloadMedia(item)}
        className={cn(
          'absolute end-2.5 bottom-2.5 z-10 grid size-9 cursor-pointer place-items-center rounded-full bg-card/95 text-foreground shadow-sm transition-all duration-200 hover:scale-105 hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70',
          'opacity-100 motion-reduce:transition-none sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100',
        )}
      >
        <Download className="size-4" />
      </button>
    </div>
  );
});
