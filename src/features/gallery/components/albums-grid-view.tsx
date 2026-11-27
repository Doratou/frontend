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
        title="هنوز آلبومی ساخته نشده"
        description="با ساخت اولین آلبوم، عکس‌ها و خاطرات اکیپ را در یک جا جمع کنید."
        action={
          <Button tone="secondary" radius="md" onClick={onCreateAlbum}>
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
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-heading-mobile-5 text-primary-80 sm:text-heading-5">
          همه آلبوم‌ها
        </h2>
        <span className="text-caption text-neutral-60">
          {formatCountLabel(albums.length, 'آلبوم')} ·{' '}
          {formatCountLabel(totalPhotos, 'عکس')}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-3">
        {albums.map((album) => (
          <AlbumCard key={album.id} album={album} onOpen={onOpenAlbum} />
        ))}
      </div>
    </div>
  );
}
