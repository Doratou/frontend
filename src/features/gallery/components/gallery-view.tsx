import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Image as ImageIcon, Plus } from 'lucide-react';
import { EmptyState } from '@/components/custom/empty-state';
import { ErrorState } from '@/components/custom/error-state';
import { GroupPageHeader } from '@/components/custom/group-page-header';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useDeleteGalleryAttachment,
  useGalleryMemberNames,
  useGroupGalleryAttachments,
} from '@/features/gallery/api/gallery-attachments';
import { stripFileExtension } from '@/features/gallery/format';
import {
  DEFAULT_GROUP_ALBUM_ID,
  useGalleryStore,
} from '@/features/gallery/stores/gallery-store';
import type {
  GalleryAlbum,
  GalleryPhoto,
} from '@/features/gallery/types';
import { downloadPhotoFile } from '@/features/gallery/utils/download-photo';
import { env } from '@/lib/api/env';
import { getApiErrorMessage } from '@/lib/api/error';
import { AddPhotoDialog } from './add-photo-dialog';
import { AlbumDetailView } from './album-detail-view';
import { AlbumsGridView } from './albums-grid-view';
import { CreateAlbumDialog } from './create-album-dialog';
import { PhotoViewerDialog } from './photo-viewer-dialog';

const EMPTY_ALBUMS: GalleryAlbum[] = [];

function GallerySkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-48 rounded-[20px] sm:h-56" />
      ))}
    </div>
  );
}

interface GalleryViewProps {
  mockup?: boolean;
  basePath?: string;
}

export function GalleryView({ mockup = false, basePath }: GalleryViewProps) {
  const { groupId = 'preview', albumId } = useParams<{
    groupId?: string;
    albumId?: string;
  }>();
  const navigate = useNavigate();
  const isMockup =
    import.meta.env.DEV && (mockup || !env.VITE_AUTH_API_ENABLED);
  const resolvedBasePath =
    basePath ?? `/group/${encodeURIComponent(groupId)}/gallery`;

  const ensureMockSeeded = useGalleryStore((s) => s.ensureMockSeeded);
  const localAlbums = useGalleryStore(
    (s) => s.albumsByGroup[groupId] ?? EMPTY_ALBUMS,
  );
  const deleteLocalPhoto = useGalleryStore((s) => s.deletePhoto);

  useEffect(() => {
    if (!isMockup) return;
    let active = true;
    void import('@/features/gallery/mock-albums').then(
      ({ createMockAlbums }) => {
        if (active) {
          ensureMockSeeded(groupId, createMockAlbums(groupId));
        }
      },
    );
    return () => {
      active = false;
    };
  }, [ensureMockSeeded, groupId, isMockup]);

  const {
    data: serverAttachments = [],
    isPending,
    isError,
    error,
    refetch,
    isRefetching,
  } = useGroupGalleryAttachments(groupId, !isMockup);
  const { data: memberNames = {} } = useGalleryMemberNames(groupId, !isMockup);
  const deleteAttachment = useDeleteGalleryAttachment(groupId);

  const [isCreateAlbumOpen, setIsCreateAlbumOpen] = useState(false);
  const [isAddPhotoOpen, setIsAddPhotoOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const albums = useMemo<GalleryAlbum[]>(() => {
    if (isMockup) return localAlbums;

    const attachmentById = new Map(
      serverAttachments.map((item) => [item.id, item]),
    );
    const assignedIds = new Set<number>();

    const syncedLocal = localAlbums.map((album) => {
      const photos = album.photos
        .filter((photo) => {
          if (!photo.attachmentId) return true;
          if (
            !attachmentById.has(photo.attachmentId) &&
            !isPending &&
            !isError
          ) {
            return false;
          }
          assignedIds.add(photo.attachmentId);
          return true;
        })
        .map((photo) => {
          const fresh = photo.attachmentId
            ? attachmentById.get(photo.attachmentId)
            : undefined;
          return fresh ? { ...photo, url: fresh.accessUrl } : photo;
        });

      return {
        ...album,
        coverUrl: photos[0]?.url ?? null,
        photos,
      };
    });

    const unassignedPhotos: GalleryPhoto[] = serverAttachments
      .filter((item) => !assignedIds.has(item.id))
      .map((item) => ({
        id: `att-${item.id}`,
        albumId: DEFAULT_GROUP_ALBUM_ID,
        attachmentId: item.id,
        originalFilename: item.originalFilename,
        title: stripFileExtension(item.originalFilename),
        url: item.accessUrl,
        creator: {
          id: item.uploaderUserId ?? 'member',
          name:
            (item.uploaderUserId && memberNames[item.uploaderUserId]) ||
            'عضو اکیپ',
        },
        createdAt: item.createdAt,
      }));

    if (unassignedPhotos.length === 0) return syncedLocal;

    const groupAlbum: GalleryAlbum = {
      id: DEFAULT_GROUP_ALBUM_ID,
      groupId,
      title: 'عکس‌های اکیپ',
      description: 'تمام عکس‌های بارگذاری‌شده در گالری اکیپ',
      coverUrl: unassignedPhotos[0]?.url ?? null,
      creator: unassignedPhotos[0]?.creator ?? { id: 'group', name: 'اکیپ' },
      createdAt: unassignedPhotos[0]?.createdAt ?? 0,
      photos: unassignedPhotos,
    };

    return [groupAlbum, ...syncedLocal];
  }, [
    groupId,
    isError,
    isMockup,
    isPending,
    localAlbums,
    memberNames,
    serverAttachments,
  ]);

  const activeAlbum = albumId
    ? albums.find((album) => album.id === albumId)
    : undefined;

  const openAlbum = (id: string) => {
    void navigate(`${resolvedBasePath}/${id}`);
  };

  const backToAlbums = () => {
    void navigate(resolvedBasePath);
  };

  const handleDeletePhoto = async (photo: GalleryPhoto) => {
    if (!isMockup && photo.attachmentId) {
      await deleteAttachment.mutateAsync(photo.attachmentId);
    }
    if (
      activeAlbum &&
      (isMockup || activeAlbum.id !== DEFAULT_GROUP_ALBUM_ID)
    ) {
      deleteLocalPhoto({
        groupId,
        albumId: activeAlbum.id,
        photoId: photo.id,
      });
    }
  };

  const handleDownloadPhoto = async (photo: GalleryPhoto) => {
    try {
      await downloadPhotoFile(photo);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const showLoading = !isMockup && isPending && albums.length === 0;
  const showError = !isMockup && isError && albums.length === 0;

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

      <div className="flex flex-col gap-6 rounded-2xl border border-secondary-60/70 bg-card p-3 sm:p-5 dark:border-secondary-60/50">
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
            icon={
              <ImageIcon className="size-8 text-secondary-70 dark:text-secondary-30" />
            }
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
        mockup={isMockup}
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
            mockup={isMockup}
            open={isAddPhotoOpen}
            onOpenChange={setIsAddPhotoOpen}
          />

          <PhotoViewerDialog
            photos={activeAlbum.photos}
            currentIndex={viewerIndex}
            onIndexChange={setViewerIndex}
            onDeletePhoto={handleDeletePhoto}
            onDownloadPhoto={(photo) => void handleDownloadPhoto(photo)}
          />
        </>
      )}
    </div>
  );
}
