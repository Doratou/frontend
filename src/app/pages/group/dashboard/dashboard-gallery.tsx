import { useState } from 'react';
import { Image, Plus } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { AlbumCard } from '@/features/gallery/components/albums/AlbumCard';
import { CreateAlbumDialog } from '@/features/gallery/components/albums/CreateAlbumDialog';
import { useGalleryAlbums } from '@/features/gallery/hooks/use-gallery-albums';
import { DashboardCard, DashboardMessage } from './dashboard-card';

export function DashboardGallery({ groupId }: { groupId: string }) {
  const navigate = useNavigate();
  const gallery = useGalleryAlbums({ groupId });
  const [createOpen, setCreateOpen] = useState(false);
  const canCreate = gallery.canCreateAlbum && !gallery.isFrozen;
  const albums = gallery.albums.slice(0, 3);

  return (
    <DashboardCard
      title="گالری"
      icon={Image}
      iconClassName="bg-info-20 text-info-50"
      to="gallery"
      linkLabel="مشاهده گالری"
    >
      {albums.length > 0 || canCreate ? (
        <div className="grid grid-cols-2 gap-3 @min-[46rem]:grid-cols-4">
          {albums.map((album) => (
            <AlbumCard
              key={album.id}
              album={album}
              preview
              onOpen={(id) =>
                void navigate(`gallery/${encodeURIComponent(id)}`)
              }
            />
          ))}
          {canCreate && (
            <Button
              variant="outline"
              className="aspect-[1.55] h-auto min-w-0 flex-col gap-2 rounded-2xl border-dashed border-primary-30 bg-primary-10 p-2 text-caption font-bold text-primary-70"
              onClick={() => setCreateOpen(true)}
            >
              <span className="grid size-9 place-items-center rounded-xl bg-primary-20">
                <Plus className="size-5" aria-hidden="true" />
              </span>
              آلبوم جدید
            </Button>
          )}
        </div>
      ) : (
        <DashboardMessage
          pending={gallery.isPending}
          retry={gallery.isError ? () => void gallery.refetch() : undefined}
        >
          {gallery.isError
            ? 'دریافت گالری انجام نشد.'
            : 'هنوز آلبومی در گالری وجود ندارد.'}
        </DashboardMessage>
      )}
      {createOpen && canCreate && (
        <CreateAlbumDialog
          groupId={groupId}
          open
          onOpenChange={setCreateOpen}
        />
      )}
    </DashboardCard>
  );
}
