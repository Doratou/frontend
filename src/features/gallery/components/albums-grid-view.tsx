import { Image as ImageIcon } from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import { Button } from '@/components/ui/button';
import { formatCountLabel } from '@/features/gallery/format';
import type { GalleryAlbum } from '@/features/gallery/types';
import { AlbumCard } from './album-card';

interface AlbumsGridViewProps {
  albums: GalleryAlbum[];
  onOpenAlbum: (albumId: string) => void;
  onCreateAlbum: () => void;
}

export function AlbumsGridView({
  albums,
  onOpenAlbum,
  onCreateAlbum,
}: AlbumsGridViewProps) {
  if (albums.length === 0) {
    return (
      <EmptyState
        icon={
          <ImageIcon className="size-8 text-secondary-70 dark:text-secondary-30" />
        }
        title="هنوز آلبومی ساخته نشده"
        description="با ساخت اولین آلبوم، عکس‌ها و خاطرات اکیپ را در یک جا جمع کنید."
        className="border-border/80 bg-muted/25"
        action={
          <Button
            tone="secondary"
            radius="md"
            onClick={onCreateAlbum}
            className="bg-secondary-70 text-neutral-10 hover:bg-secondary-80"
          >
            افزودن آلبوم
          </Button>
        }
      />
    );
  }

  const totalPhotos = albums.reduce(
    (sum, album) => sum + album.photos.length,
    0,
  );

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-heading-mobile-4 text-foreground sm:text-heading-5">
          همه آلبوم‌ها
        </h2>
        <span className="rounded-lg bg-muted/60 px-2.5 py-1 text-caption text-muted-foreground">
          {formatCountLabel(albums.length, 'آلبوم')} ·{' '}
          {formatCountLabel(totalPhotos, 'عکس')}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
        {albums.map((album) => (
          <AlbumCard key={album.id} album={album} onOpen={onOpenAlbum} />
        ))}
      </div>
    </div>
  );
}
