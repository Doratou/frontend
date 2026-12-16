import { useState } from 'react';
import { ArrowLeft, ChevronDown, Image as ImageIcon } from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { formatCountLabel } from '@/features/gallery/format';
import type { GalleryAlbum, GalleryPhoto } from '@/features/gallery/types';
import { copyToClipboard } from '@/utils/clipboard';
import { PinterestMasonry } from '../PinterestMasonry';
import { AlbumShowcaseHeader } from './AlbumShowcaseHeader';

interface AlbumDetailViewProps {
  album: GalleryAlbum;
  onBack: () => void;
  onAddPhoto: () => void;
  onSelectPhoto: (index: number) => void;
  onDownloadPhoto: (photo: GalleryPhoto) => void;
}

export function AlbumDetailView({
  album,
  onBack,
  onAddPhoto,
  onSelectPhoto,
  onDownloadPhoto,
}: AlbumDetailViewProps) {
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);

  const handleShareAlbum = async () => {
    const copied = await copyToClipboard(window.location.href);
    if (copied) {
      toast.success('لینک آلبوم در حافظه کپی شد.');
    } else {
      toast.error('امکان کپی خودکار لینک وجود ندارد.');
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {!isHeaderHidden && (
        <AlbumShowcaseHeader
          album={album}
          onShare={() => void handleShareAlbum()}
          onHide={() => setIsHeaderHidden(true)}
          onSelectPhoto={onSelectPhoto}
        />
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
              گالری عکس‌ها ({formatCountLabel(album.photos.length, 'عکس')})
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

      {album.photos.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="size-8 text-secondary-70" />}
          title="این آلبوم هنوز عکسی ندارد"
          description="اولین عکس را به این آلبوم اضافه کنید."
          className="border-border/80 bg-muted/25"
          action={
            <Button
              tone="secondary"
              radius="md"
              onClick={onAddPhoto}
              className="bg-secondary-70 text-neutral-10 hover:bg-secondary-80"
            >
              افزودن عکس
            </Button>
          }
        />
      ) : (
        <PinterestMasonry
          photos={album.photos}
          onSelectPhoto={onSelectPhoto}
          onDownloadPhoto={onDownloadPhoto}
        />
      )}
    </div>
  );
}
