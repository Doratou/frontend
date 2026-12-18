import {
  ChevronLeft,
  ChevronRight,
  HardDrive,
  Image as ImageIcon,
  Lock,
  Search,
  X,
} from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import { TextField } from '@/components/custom/text-field';
import { Button } from '@/components/ui/button';
import { formatCountLabel, formatFileSizeMb } from '@/features/gallery/format';
import type {
  GalleryAlbum,
  GalleryStorage,
  GallerySummary,
} from '@/features/gallery/types';
import type { Pagination } from '@/lib/api/pagination';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { AlbumCard } from './AlbumCard';

interface AlbumsGridViewProps {
  albums: GalleryAlbum[];
  summary: GallerySummary | null;
  storage: GalleryStorage | null;
  pagination: Pagination | null;
  isFrozen: boolean;
  canCreateAlbum: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onOpenAlbum: (albumId: string) => void;
  onCreateAlbum: () => void;
  onEditAlbum: (album: GalleryAlbum) => void;
  onDeleteAlbum: (album: GalleryAlbum) => void;
}

export function AlbumsGridView({
  albums,
  summary,
  storage,
  pagination,
  isFrozen,
  canCreateAlbum,
  search,
  onSearchChange,
  onPageChange,
  onOpenAlbum,
  onCreateAlbum,
  onEditAlbum,
  onDeleteAlbum,
}: AlbumsGridViewProps) {
  const usedRatio =
    storage && storage.limitBytes > 0
      ? Math.min(
          100,
          Math.round((storage.usedBytes / storage.limitBytes) * 100),
        )
      : 0;
  const isStorageNearFull = usedRatio >= 85;
  const totalPages = pagination
    ? Math.max(1, Math.ceil(pagination.total / pagination.limit))
    : 1;
  const currentPage = pagination?.page ?? 1;
  const hasSearch = search.trim().length > 0;

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {isFrozen && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-warning-40/60 bg-warning-10/60 px-3.5 py-2.5 text-paragraph-sm text-foreground"
        >
          <Lock className="size-4 shrink-0 text-warning-60" />
          <span>
            گالری این اکیپ در حالت فقط‌خواندنی است؛ امکان مشاهده و دانلود
            فایل‌ها برقرار است، اما افزودن یا تغییر آلبوم غیرفعال است.
          </span>
        </div>
      )}

      {(albums.length > 0 || hasSearch || summary || storage) && (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {(albums.length > 0 || hasSearch) && (
            <TextField
              label="جستجو در آلبوم‌ها"
              placeholder="عنوان آلبوم..."
              value={search}
              maxLength={100}
              iconCircle={false}
              onChange={(event) => onSearchChange(event.target.value)}
              startAdornment={<Search className="size-4" />}
              endAdornment={
                hasSearch ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-md"
                    radius="full"
                    aria-label="پاک کردن جستجو"
                    onClick={() => onSearchChange('')}
                    className="size-8"
                  >
                    <X className="size-3.5" />
                  </Button>
                ) : undefined
              }
              fieldSize="md"
              containerClassName="order-2 w-full lg:order-1 lg:max-w-xs"
            />
          )}

          {(summary || storage) && (
            <div className="order-1 flex flex-col gap-2.5 rounded-xl border border-border/70 bg-muted/20 px-3 py-2 sm:flex-row sm:items-center sm:justify-between lg:order-2 lg:ms-auto lg:w-auto lg:gap-4">
              {summary && (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span className="rounded-md bg-card px-2 py-0.5 font-medium text-foreground shadow-2xs">
                    {formatCountLabel(summary.albumCount, 'آلبوم')}
                  </span>
                  <span className="rounded-md bg-card px-2 py-0.5 shadow-2xs">
                    {formatCountLabel(summary.imageCount, 'عکس')}
                  </span>
                  {summary.videoCount > 0 && (
                    <span className="rounded-md bg-card px-2 py-0.5 shadow-2xs">
                      {formatCountLabel(summary.videoCount, 'ویدیو')}
                    </span>
                  )}
                </div>
              )}

              {summary && storage && (
                <span
                  aria-hidden="true"
                  className="hidden h-5 w-px bg-border/80 sm:block"
                />
              )}

              {storage && (
                <div className="flex min-w-0 flex-col gap-1 sm:min-w-48">
                  <div className="flex items-center justify-between gap-3 text-[11px]">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <HardDrive className="size-3 shrink-0 text-secondary-70" />
                      <span>فضای اکیپ</span>
                    </span>
                    <span className="font-medium text-foreground">
                      {formatFileSizeMb(storage.usedBytes)} /{' '}
                      {formatFileSizeMb(storage.limitBytes)}
                    </span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-border/70">
                    <div
                      style={{ width: `${usedRatio}%` }}
                      className={cn(
                        'h-full rounded-full transition-all duration-300',
                        isStorageNearFull ? 'bg-danger-50' : 'bg-secondary-70',
                      )}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {albums.length === 0 ? (
        hasSearch ? (
          <EmptyState
            icon={<Search className="size-8 text-secondary-70" />}
            title="آلبومی با این عنوان پیدا نشد"
            description="عبارت جستجو را تغییر دهید یا فیلتر را پاک کنید."
            className="border-border/80 bg-muted/25"
            action={
              <Button
                variant="outline"
                tone="secondary"
                radius="md"
                onClick={() => onSearchChange('')}
              >
                پاک کردن جستجو
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={<ImageIcon className="size-8 text-secondary-70" />}
            title="هنوز آلبومی ساخته نشده"
            description="با ساخت اولین آلبوم، عکس‌ها و خاطرات اکیپ را در یک جا جمع کنید."
            className="border-border/80 bg-muted/25"
            action={
              canCreateAlbum && !isFrozen ? (
                <Button
                  tone="secondary"
                  radius="md"
                  onClick={onCreateAlbum}
                  className="bg-secondary-70 text-neutral-10 hover:bg-secondary-80"
                >
                  افزودن آلبوم
                </Button>
              ) : undefined
            }
          />
        )
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
          {albums.map((album) => (
            <AlbumCard
              key={album.id}
              album={album}
              onOpen={onOpenAlbum}
              onEdit={onEditAlbum}
              onDelete={onDeleteAlbum}
            />
          ))}
        </div>
      )}

      {(totalPages > 1 || currentPage > 1) && (
        <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-3">
          <span className="text-caption text-muted-foreground">
            صفحه {formatNumber(currentPage)} از {formatNumber(totalPages)}
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              tone="secondary"
              size="md"
              radius="md"
              disabled={currentPage <= 1}
              startIcon={<ChevronRight className="size-4" />}
              onClick={() => onPageChange(currentPage - 1)}
            >
              قبلی
            </Button>
            <Button
              type="button"
              variant="outline"
              tone="secondary"
              size="md"
              radius="md"
              disabled={currentPage >= totalPages}
              endIcon={<ChevronLeft className="size-4" />}
              onClick={() => onPageChange(currentPage + 1)}
            >
              بعدی
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
