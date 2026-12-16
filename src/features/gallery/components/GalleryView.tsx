import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Image as ImageIcon, Plus } from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import { ErrorState } from '@/components/custom/error-state';
import { GroupPageHeader } from '@/components/custom/group-page-header';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useGalleryAlbums } from '@/features/gallery/hooks/use-gallery-albums';
import type { GalleryPhoto } from '@/features/gallery/types';
import { downloadPhotoFile } from '@/features/gallery/utils/download-photo';
import { useGroupId } from '@/hooks/use-group-id';
import { getApiErrorMessage } from '@/lib/api/error';
import { AddPhotoDialog } from './add-photo/AddPhotoDialog';
import { AlbumDetailView } from './albums/AlbumDetailView';
import { AlbumsGridView } from './albums/AlbumsGridView';
import { CreateAlbumDialog } from './albums/CreateAlbumDialog';
import { PhotoViewerDialog } from './viewer/PhotoViewerDialog';

function GallerySkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-48 rounded-[20px] sm:h-56" />
      ))}
    </div>
  );
}

export function GalleryView() {
  const groupId = useGroupId();
  const { albumId } = useParams<{ albumId?: string }>();
  const navigate = useNavigate();
  const basePath = `/group/${encodeURIComponent(groupId)}/gallery`;

  const {
    albums,
    isPending,
    isError,
    error,
    isRefetching,
    refetch,
    deletePhoto,
  } = useGalleryAlbums(groupId);

  const [isCreateAlbumOpen, setIsCreateAlbumOpen] = useState(false);
  const [isAddPhotoOpen, setIsAddPhotoOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const activeAlbum = albumId
    ? albums.find((album) => album.id === albumId)
    : undefined;

  const openAlbum = (id: string) => {
    void navigate(`${basePath}/${id}`);
  };

  const backToAlbums = () => {
    void navigate(basePath);
  };

  const handleDownloadPhoto = async (photo: GalleryPhoto) => {
    try {
      await downloadPhotoFile(photo);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const showLoading = isPending && albums.length === 0;
  const showError = isError && albums.length === 0;

  return (
    <div className="flex flex-col gap-3 px-3 py-2.5 md:p-0">
      <GroupPageHeader
        title="گالری"
        logo={<ImageIcon className="size-6" />}
        action={
          <Button
            tone="secondary"
            radius="md"
            endIcon={<Plus className="size-4" />}
            onClick={() =>
              activeAlbum ? setIsAddPhotoOpen(true) : setIsCreateAlbumOpen(true)
            }
            className="shrink-0 bg-secondary-70 hover:bg-secondary-80 max-[400px]:w-8.75 max-[400px]:px-0"
          >
            <span className="max-[400px]:sr-only">
              {activeAlbum ? 'افزودن عکس' : 'افزودن آلبوم'}
            </span>
          </Button>
        }
      />

      <div className="flex flex-col gap-6 rounded-2xl border border-secondary-60/70 bg-card p-3 sm:p-5">
        {showLoading ? (
          <GallerySkeleton />
        ) : showError ? (
          <ErrorState
            error={error}
            onRetry={() => void refetch()}
            isRetrying={isRefetching}
          />
        ) : albumId && !activeAlbum ? (
          <EmptyState
            icon={<ImageIcon className="size-8 text-secondary-70" />}
            title="آلبوم مورد نظر پیدا نشد"
            description="ممکن است این آلبوم حذف شده باشد یا آدرس آن معتبر نباشد."
            className="border-border/80 bg-muted/25"
            action={
              <Button tone="secondary" radius="md" onClick={backToAlbums}>
                بازگشت به آلبوم‌ها
              </Button>
            }
          />
        ) : activeAlbum ? (
          <AlbumDetailView
            album={activeAlbum}
            onBack={backToAlbums}
            onAddPhoto={() => setIsAddPhotoOpen(true)}
            onSelectPhoto={setViewerIndex}
            onDownloadPhoto={(photo) => void handleDownloadPhoto(photo)}
          />
        ) : (
          <AlbumsGridView
            albums={albums}
            onOpenAlbum={openAlbum}
            onCreateAlbum={() => setIsCreateAlbumOpen(true)}
          />
        )}
      </div>

      <CreateAlbumDialog
        groupId={groupId}
        open={isCreateAlbumOpen}
        onOpenChange={setIsCreateAlbumOpen}
        onCreated={openAlbum}
      />

      {activeAlbum && (
        <>
          <AddPhotoDialog
            groupId={groupId}
            albumId={activeAlbum.id}
            albumTitle={activeAlbum.title}
            open={isAddPhotoOpen}
            onOpenChange={setIsAddPhotoOpen}
          />

          <PhotoViewerDialog
            photos={activeAlbum.photos}
            currentIndex={viewerIndex}
            onIndexChange={setViewerIndex}
            onDeletePhoto={(photo) => deletePhoto(activeAlbum.id, photo)}
            onDownloadPhoto={(photo) => void handleDownloadPhoto(photo)}
          />
        </>
      )}
    </div>
  );
}
