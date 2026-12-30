import { SharePhotos } from '../SharePhotos';
import { useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Lock,
  Search,
  X,
} from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import { SegmentedSwitch } from '@/components/custom/segmented-switch';
import { UnderlineTabs } from '@/components/custom/underline-tabs';
import { TextField } from '@/components/custom/text-field';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCountLabel } from '@/features/gallery/format';
import type {
  GalleryAlbum,
  GalleryMedia,
  GalleryMediaFilter,
} from '@/features/gallery/types';
import type { Pagination } from '@/lib/api/pagination';
import { formatNumber } from '@/utils/format';
import { PinterestMasonry } from '../PinterestMasonry';
import { AlbumShowcaseHeader } from './AlbumShowcaseHeader';

interface AlbumDetailViewProps {
  album: GalleryAlbum;
  media: GalleryMedia[];
  pagination: Pagination | null;
  isFetchingMedia: boolean;
  kindFilter: GalleryMediaFilter;
  onKindFilterChange: (kind: GalleryMediaFilter) => void;
  search: string;
  onSearchChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onBack: () => void;
  onAddMedia: () => void;
  onEditAlbum: () => void;
  onDeleteAlbum: () => void;
  onSelectMedia: (index: number) => void;
  onDownloadMedia: (media: GalleryMedia) => void;
}

const KIND_OPTIONS = [
  { id: 'ALL' as const, label: 'همه' },
  { id: 'IMAGE' as const, label: 'عکس‌ها' },
  { id: 'VIDEO' as const, label: 'ویدیوها' },
];

export function AlbumDetailView({
  album,
  media,
  pagination,
  isFetchingMedia,
  kindFilter,
  onKindFilterChange,
  search,
  onSearchChange,
  onPageChange,
  onBack,
  onAddMedia,
  onEditAlbum,
  onDeleteAlbum,
  onSelectMedia,
  onDownloadMedia,
}: AlbumDetailViewProps) {
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);

  const hasFilters = search.trim().length > 0 || kindFilter !== 'ALL';
  const totalPages = pagination
    ? Math.max(1, Math.ceil(pagination.total / pagination.limit))
    : 1;
  const currentPage = pagination?.page ?? 1;

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {album.isFrozen && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-warning-40/60 bg-warning-10/60 px-3.5 py-2.5 text-paragraph-sm text-foreground"
        >
          <Lock className="size-4 shrink-0 text-warning-60" />
          <span>
            این اکیپ در حالت فقط‌خواندنی است؛ می‌توانید فایل‌ها را مشاهده و
            دانلود کنید، اما افزودن یا ویرایش امکان‌پذیر نیست.
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {isHeaderHidden ? (
            <>
              <h2 className="truncate text-heading-mobile-3 text-foreground sm:text-heading-4">
                <bdi>{album.title}</bdi>
              </h2>
              <Button
                type="button"
                variant="outline"
                tone="secondary"
                size="md"
                radius="md"
                startIcon={<ChevronDown className="size-3.5" />}
                onClick={() => setIsHeaderHidden(false)}
                className="h-7.5 shrink-0 gap-1.5 px-2 text-caption sm:h-8 sm:px-2.5 sm:text-button-sm"
              >
                نمایش معرفی
              </Button>
            </>
          ) : (
            <span className="text-button-sm font-medium text-muted-foreground">
              محتوای آلبوم ({formatCountLabel(album.mediaCount, 'فایل')})
            </span>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          tone="secondary"
          size="icon-md"
          radius="md"
          aria-label="بازگشت به آلبوم‌ها"
          onClick={onBack}
          className="size-9 border-secondary-70 text-secondary-70 sm:size-10"
        >
          <ArrowLeft className="size-4.5 sm:size-5" />
        </Button>
      </div>

      <SharePhotos
        key={album.id + ':' + media.map((item) => item.id).join(',')}
        media={media}
      />
      {!isHeaderHidden && (
        <AlbumShowcaseHeader
          album={album}
          media={media}
          onHide={() => setIsHeaderHidden(true)}
          onEdit={album.canEdit ? onEditAlbum : undefined}
          onDelete={album.canDelete ? onDeleteAlbum : undefined}
          onSelectMedia={onSelectMedia}
        />
      )}

      {(album.mediaCount > 0 || hasFilters) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TextField
            label="جستجو در آلبوم"
            placeholder="عنوان عکس یا ویدیو..."
            value={search}
            maxLength={100}
            iconCircle={false}
            onChange={(event) => onSearchChange(event.target.value)}
            startAdornment={<Search className="size-4" />}
            endAdornment={
              search.trim().length > 0 ? (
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
            containerClassName="w-full sm:max-w-xs"
          />

          <div className="w-full sm:hidden">
            <UnderlineTabs
              options={KIND_OPTIONS}
              value={kindFilter}
              onChange={onKindFilterChange}
              role="radiogroup"
              ariaLabel="فیلتر نوع فایل"
            />
          </div>

          <div className="hidden sm:block sm:self-center">
            <SegmentedSwitch
              options={KIND_OPTIONS}
              value={kindFilter}
              onChange={onKindFilterChange}
              size="md"
              role="radiogroup"
              ariaLabel="فیلتر نوع فایل"
            />
          </div>
        </div>
      )}

      {isFetchingMedia && media.length === 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {Array.from({ length: 8 }, (_, idx) => (
            <Skeleton key={idx} className="aspect-[4/5] rounded-2xl" />
          ))}
        </div>
      ) : media.length === 0 ? (
        hasFilters ? (
          <EmptyState
            icon={<Search className="size-8 text-secondary-70" />}
            title="فایلی با این فیلتر پیدا نشد"
            description="فیلتر نوع فایل یا عبارت جستجو را تغییر دهید."
            className="border-border/80 bg-muted/25"
            action={
              <Button
                variant="outline"
                tone="secondary"
                radius="md"
                onClick={() => {
                  onKindFilterChange('ALL');
                  onSearchChange('');
                }}
              >
                پاک کردن فیلترها
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={<ImageIcon className="size-8 text-secondary-70" />}
            title="این آلبوم هنوز فایلی ندارد"
            description="اولین عکس یا ویدیو را به این آلبوم اضافه کنید."
            className="border-border/80 bg-muted/25"
            action={
              album.canAddMedia && !album.isFrozen ? (
                <Button
                  tone="secondary"
                  radius="md"
                  onClick={onAddMedia}
                  className="bg-secondary-70 text-neutral-10 hover:bg-secondary-80"
                >
                  افزودن عکس یا ویدیو
                </Button>
              ) : undefined
            }
          />
        )
      ) : (
        <PinterestMasonry
          media={media}
          onSelectMedia={onSelectMedia}
          onDownloadMedia={onDownloadMedia}
        />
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
