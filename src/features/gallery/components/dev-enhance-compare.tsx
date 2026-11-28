import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  Columns2,
  Download,
  Loader2,
  MoveHorizontal,
  Sparkles,
  Trash2,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { createLocalId } from '@/features/gallery/format';
import { GALLERY_SAMPLE_ASSETS } from '@/features/gallery/mock-albums';
import { triggerAnchorDownload } from '@/features/gallery/utils/download-photo';
import {
  enhanceGalleryImage,
  type EnhancedImageResult,
} from '@/features/gallery/utils/enhance-image';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';

interface ComparedItem {
  id: string;
  name: string;
  originalUrl: string;
  enhancedUrl: string;
  originalBytes: number;
  enhancedBytes: number;
  originalWidth: number;
  originalHeight: number;
  enhancedWidth: number;
  enhancedHeight: number;
  durationMs: number;
  engineLabel: string;
}

type CompareMode = 'split' | 'side-by-side';

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.round(bytes / 1024)} KB`;
}

function revokeUrls(urls: string[]): void {
  for (const url of urls) {
    URL.revokeObjectURL(url);
  }
}

export function DevEnhanceCompare() {
  const inputRef = useRef<HTMLInputElement>(null);
  const urlsRef = useRef<string[]>([]);
  const splitStageRef = useRef<HTMLDivElement>(null);

  const [items, setItems] = useState<ComparedItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [mode, setMode] = useState<CompareMode>('split');
  const [splitPercent, setSplitPercent] = useState(50);
  const [isZoomed, setIsZoomed] = useState(false);
  const [panOrigin, setPanOrigin] = useState({ x: 50, y: 50 });
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);

  useEffect(() => () => revokeUrls(urlsRef.current), []);

  const selectedItem =
    items.find((item) => item.id === selectedId) ?? items[0] ?? null;

  const processFiles = async (fileList: File[]) => {
    const imageFiles = fileList.filter(
      (file) =>
        file.type.startsWith('image/') ||
        (file.type === '' &&
          /\.(jpe?g|png|webp|avif|gif|bmp|svg|heic|heif)$/i.test(file.name)),
    );
    if (imageFiles.length === 0) return;

    setIsProcessing(true);
    try {
      const processed: ComparedItem[] = [];
      for (const file of imageFiles) {
        const result: EnhancedImageResult = await enhanceGalleryImage(file);
        const originalUrl = URL.createObjectURL(file);
        const enhancedUrl = URL.createObjectURL(result.file);
        urlsRef.current.push(originalUrl, enhancedUrl);

        processed.push({
          id: createLocalId(),
          name: file.name,
          originalUrl,
          enhancedUrl,
          originalBytes: file.size,
          enhancedBytes: result.file.size,
          originalWidth: result.originalWidth ?? result.width,
          originalHeight: result.originalHeight ?? result.height,
          enhancedWidth: result.width,
          enhancedHeight: result.height,
          durationMs: result.durationMs ?? 0,
          engineLabel: result.wasEnhanced
            ? `${(result.engine ?? 'webgl2').toUpperCase()} · ${result.resizeFilter ?? 'none'}`
            : 'SKIPPED (ORIGINAL)',
        });
      }

      setItems((prev) => [...processed, ...prev]);
      if (processed[0]) {
        setSelectedId(processed[0].id);
      }
    } catch {
      toast.error('پردازش تصویر ناموفق بود.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLoadSample = async (src: string, fileName: string) => {
    setIsProcessing(true);
    try {
      const response = await fetch(src);
      if (!response.ok) {
        throw new Error('Failed to load sample image');
      }
      const blob = await response.blob();
      const file = new File([blob], fileName, {
        type: blob.type || 'image/jpeg',
      });
      await processFiles([file]);
    } catch {
      toast.error('بارگذاری تصویر نمونه ناموفق بود.');
      setIsProcessing(false);
    }
  };

  const handleClear = () => {
    revokeUrls(urlsRef.current);
    urlsRef.current = [];
    setItems([]);
    setSelectedId(null);
  };

  const updateSplitFromClientX = (clientX: number) => {
    const stage = splitStageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.min(98, Math.max(2, pct)));
  };

  const handleStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingSlider(true);
    updateSplitFromClientX(e.clientX);
  };

  const handleStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const stage = splitStageRef.current;
    if (isZoomed && stage) {
      const rect = stage.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setPanOrigin({
          x: Math.min(
            100,
            Math.max(0, ((e.clientX - rect.left) / rect.width) * 100),
          ),
          y: Math.min(
            100,
            Math.max(0, ((e.clientY - rect.top) / rect.height) * 100),
          ),
        });
      }
    }
    if (isDraggingSlider) {
      updateSplitFromClientX(e.clientX);
    }
  };

  const handleStagePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (isDraggingSlider) {
      setIsDraggingSlider(false);
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const telemetryCards = selectedItem
    ? [
        {
          label: 'زمان پردازش',
          value: `${formatNumber(selectedItem.durationMs)} ms`,
        },
        {
          label: 'موتور و فیلتر',
          value: selectedItem.engineLabel,
        },
        {
          label: 'ابعاد (قبل → بعد)',
          value: `${formatNumber(selectedItem.originalWidth)}×${formatNumber(selectedItem.originalHeight)} → ${formatNumber(selectedItem.enhancedWidth)}×${formatNumber(selectedItem.enhancedHeight)}`,
        },
        {
          label: 'حجم (قبل → بعد)',
          value: `${formatBytes(selectedItem.originalBytes)} → ${formatBytes(selectedItem.enhancedBytes)}`,
        },
      ]
    : [];

  return (
    <div className="flex flex-col gap-4 rounded-[20px] border border-primary-20 bg-card p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-heading-mobile-3 text-primary-80 sm:text-heading-5">
            <Sparkles className="size-5 text-secondary-70" />
            آزمایشگاه مقایسه کیفیت (Dev)
          </h2>
          <p className="text-caption text-neutral-60">
            مقایسه مستقیم عکس اصلی با خروجی Pica + WebGL2 همراه با ابعاد، حجم و
            زمان پردازش
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              const selected = Array.from(e.target.files ?? []);
              e.target.value = '';
              void processFiles(selected);
            }}
          />
          {items.length > 0 && (
            <Button
              type="button"
              variant="outline"
              tone="primary"
              radius="md"
              disabled={isProcessing}
              onClick={handleClear}
            >
              <Trash2 className="size-4" />
              پاک کردن
            </Button>
          )}
          <Button
            type="button"
            variant="default"
            tone="secondary"
            radius="md"
            disabled={isProcessing}
            onClick={() => inputRef.current?.click()}
          >
            {isProcessing ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Upload className="size-4" />
            )}
            انتخاب عکس از سیستم
          </Button>
        </div>
      </div>

      {/* Quick sample triggers */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-secondary-20 bg-secondary-10 p-2.5">
        <span className="px-1 text-caption font-medium text-neutral-70">
          تست سریع روی نمونه‌ها:
        </span>
        {GALLERY_SAMPLE_ASSETS.map((sample) => (
          <Button
            key={sample.fileName}
            type="button"
            variant="outline"
            tone="secondary"
            radius="md"
            disabled={isProcessing}
            className="h-7 px-2.5 text-caption"
            onClick={() => void handleLoadSample(sample.src, sample.fileName)}
          >
            {sample.label}
          </Button>
        ))}
      </div>

      {items.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={cn(
                'flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-caption font-medium transition-colors',
                item.id === selectedItem?.id
                  ? 'border-secondary-70 bg-secondary-10 text-secondary-80'
                  : 'border-primary-20 bg-card text-neutral-60 hover:text-primary-80',
              )}
            >
              <span className="max-w-36 truncate">
                <bdi dir="ltr">{item.name}</bdi>
              </span>
              <span dir="ltr" className="opacity-80">
                {formatNumber(item.durationMs)} ms
              </span>
            </button>
          ))}
        </div>
      )}

      {selectedItem ? (
        <>
          {/* Telemetry strip */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {telemetryCards.map((card) => (
              <div
                key={card.label}
                className="rounded-xl border border-primary-10 bg-secondary-10/60 p-3"
              >
                <div className="text-caption text-neutral-60">{card.label}</div>
                <div
                  dir="ltr"
                  className="mt-1 text-button-sm font-bold text-primary-80"
                >
                  {card.value}
                </div>
              </div>
            ))}
          </div>

          {/* View controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="حالت مقایسه"
              className="flex items-center gap-1 rounded-xl border border-secondary-20 bg-secondary-10 p-1"
            >
              {(
                [
                  {
                    value: 'split',
                    label: 'اسلایدر کشویی',
                    icon: MoveHorizontal,
                  },
                  { value: 'side-by-side', label: 'کنار هم', icon: Columns2 },
                ] as const
              ).map(({ value, label, icon: Icon }) => {
                const active = mode === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMode(value)}
                    className={cn(
                      'flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-button-sm transition-colors',
                      active
                        ? 'bg-secondary-70 text-neutral-10'
                        : 'text-secondary-70 hover:bg-secondary-20/50',
                    )}
                  >
                    <Icon className="size-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                tone="primary"
                radius="md"
                onClick={() => setIsZoomed((prev) => !prev)}
              >
                {isZoomed ? (
                  <ZoomOut className="size-4" />
                ) : (
                  <ZoomIn className="size-4" />
                )}
                {isZoomed ? 'حالت ۱x' : 'زوم ۲x جزئیات'}
              </Button>
              <Button
                type="button"
                variant="outline"
                tone="secondary"
                radius="md"
                onClick={() =>
                  triggerAnchorDownload(
                    selectedItem.enhancedUrl,
                    `enhanced-${selectedItem.name}`,
                  )
                }
              >
                <Download className="size-4" />
                دانلود خروجی
              </Button>
            </div>
          </div>

          {/* Comparison viewport */}
          {mode === 'split' ? (
            <div
              ref={splitStageRef}
              dir="ltr"
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={handleStagePointerUp}
              className="relative h-[62vh] min-h-80 w-full cursor-ew-resize overflow-hidden rounded-2xl bg-neutral-80 select-none"
            >
              {/* Enhanced image (full background) */}
              <img
                src={selectedItem.enhancedUrl}
                alt="نسخه بهینه‌شده"
                draggable={false}
                style={{
                  transformOrigin: `${panOrigin.x}% ${panOrigin.y}%`,
                  transform: isZoomed ? 'scale(2)' : 'scale(1)',
                }}
                className="pointer-events-none size-full object-contain transition-transform duration-150"
              />

              {/* Original image (clipped left side) */}
              <div
                className="pointer-events-none absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
              >
                <img
                  src={selectedItem.originalUrl}
                  alt="عکس اصلی"
                  draggable={false}
                  style={{
                    transformOrigin: `${panOrigin.x}% ${panOrigin.y}%`,
                    transform: isZoomed ? 'scale(2)' : 'scale(1)',
                  }}
                  className="size-full object-contain transition-transform duration-150"
                />
              </div>

              {/* Labels (physical left/right inside dir="ltr" split canvas) */}
              <span className="pointer-events-none absolute top-3 left-3 rounded-lg bg-black/70 px-2.5 py-1 text-caption font-medium text-white backdrop-blur-xs">
                اصلی ({formatNumber(selectedItem.originalWidth)}×
                {formatNumber(selectedItem.originalHeight)})
              </span>
              <span className="pointer-events-none absolute top-3 right-3 rounded-lg bg-secondary-70/90 px-2.5 py-1 text-caption font-medium text-white backdrop-blur-xs">
                بهینه‌شده ({formatNumber(selectedItem.enhancedWidth)}×
                {formatNumber(selectedItem.enhancedHeight)})
              </span>

              {/* Split divider */}
              <div
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.8)]"
                style={{ left: `${splitPercent}%` }}
              >
                <div className="absolute top-1/2 left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/80 bg-black/75 text-white shadow-lg">
                  <MoveHorizontal className="size-4" />
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="relative flex h-[54vh] min-h-72 flex-col overflow-hidden rounded-2xl bg-neutral-80">
                <span className="absolute end-3 top-3 z-10 rounded-lg bg-black/70 px-2.5 py-1 text-caption font-medium text-white">
                  اصلی ·{' '}
                  <bdi dir="ltr">{formatBytes(selectedItem.originalBytes)}</bdi>
                </span>
                <img
                  src={selectedItem.originalUrl}
                  alt="عکس اصلی"
                  className={cn(
                    'size-full object-contain transition-transform duration-150',
                    isZoomed && 'scale-150',
                  )}
                />
              </div>
              <div className="relative flex h-[54vh] min-h-72 flex-col overflow-hidden rounded-2xl bg-neutral-80">
                <span className="absolute end-3 top-3 z-10 rounded-lg bg-secondary-70/90 px-2.5 py-1 text-caption font-medium text-white">
                  بهینه‌شده ·{' '}
                  <bdi dir="ltr">{formatBytes(selectedItem.enhancedBytes)}</bdi>
                </span>
                <img
                  src={selectedItem.enhancedUrl}
                  alt="نسخه بهینه‌شده"
                  className={cn(
                    'size-full object-contain transition-transform duration-150',
                    isZoomed && 'scale-150',
                  )}
                />
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-primary-20 bg-secondary-10/40 py-14 text-center">
          <Sparkles className="size-8 text-secondary-70" />
          <p className="text-button-sm font-bold text-primary-80">
            یک عکس انتخاب کن یا یکی از نمونه‌های بالا را بزن
          </p>
          <p className="text-caption text-neutral-60">
            نتیجه پردازش همزمان روی اسلایدر قابل مقایسه نمایش داده می‌شود
          </p>
        </div>
      )}
    </div>
  );
}
