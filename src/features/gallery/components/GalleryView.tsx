import { useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Image as ImageIcon, Plus } from 'lucide-react';
import { ConfirmDialog } from '@/components/custom/confirm-dialog';
import { EmptyState } from '@/components/custom/empty-state';
import { ErrorState } from '@/components/custom/error-state';
import { GroupPageHeader } from '@/components/custom/group-page-header';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useDeleteGalleryAlbum } from '@/features/gallery/api/albums';
import {
  getGalleryErrorCode,
  getGalleryErrorMessage,
} from '@/features/gallery/api/gallery-error';
import { useDeleteGalleryMedia } from '@/features/gallery/api/media';
import {
  useAlbumDetail,
  useGalleryAlbums,
} from '@/features/gallery/hooks/use-gallery-albums';
import type {
  GalleryAlbum,
  GalleryMedia,
  GalleryMediaFilter,
} from '@/features/gallery/types';
import { downloadMediaFile } from '@/features/gallery/utils/download-photo';
import { useGroupId } from '@/hooks/use-group-id';
import { GroupAdminModeration, useGroupAdminMode } from '@/hooks/use-group-admin-mode';
import { AddPhotoDialog } from './add-photo/AddPhotoDialog';
import { AlbumDetailView } from './albums/AlbumDetailView';
import { AlbumsGridView } from './albums/AlbumsGridView';
import { CreateAlbumDialog } from './albums/CreateAlbumDialog';
import { EditAlbumDialog } from './albums/EditAlbumDialog';
import { PhotoViewerDialog } from './viewer/PhotoViewerDialog';

const ALBUMS_PAGE_SIZE = 20;
const MEDIA_PAGE_SIZE = 40;
const SEARCH_DEBOUNCE_MS = 300;

function useDebouncedValue(value: string, delayMs: number): string {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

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
  'use memo';

  const groupId = useGroupId();
  const admin = useGroupAdminMode();
  const canModerate = useContext(GroupAdminModeration);
  const { albumId: memberAlbumId, resourceId } = useParams<{ albumId?: string; resourceId?: string }>();
  const albumId = admin ? resourceId : memberAlbumId;
  const navigate = useNavigate();
  const basePath = `${admin ? '/admin/groups' : '/group'}/${encodeURIComponent(groupId)}/gallery`;

  // Albums list query state
  const [albumsPage, setAlbumsPage] = useState(1);
  const [albumsSearch, setAlbumsSearch] = useState('');
  const debouncedAlbumsSearch = useDebouncedValue(
    albumsSearch,
    SEARCH_DEBOUNCE_MS,
  );

  // Album detail query state
  const [mediaPage, setMediaPage] = useState(1);
  const [mediaKind, setMediaKind] = useState<GalleryMediaFilter>('ALL');
  const [mediaSearch, setMediaSearch] = useState('');
  const debouncedMediaSearch = useDebouncedValue(
    mediaSearch,
    SEARCH_DEBOUNCE_MS,
  );

  // Dialog & viewer states
  const [isCreateAlbumOpen, setIsCreateAlbumOpen] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState<GalleryAlbum | null>(null);
  const [deletingAlbum, setDeletingAlbum] = useState<GalleryAlbum | null>(null);
  const [isAddMediaOpen, setIsAddMediaOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const albumsQuery = useGalleryAlbums({
    groupId,
    page: albumsPage,
    limit: ALBUMS_PAGE_SIZE,
    sort: 'newest',
    search: debouncedAlbumsSearch,
  });

  const detailQuery = useAlbumDetail({
    groupId,
    albumId: albumId ?? '',
    page: mediaPage,
    limit: MEDIA_PAGE_SIZE,
    sort: 'newest',
    search: debouncedMediaSearch,
    kind: mediaKind === 'ALL' ? undefined : mediaKind,
  });

  const deleteAlbumMutation = useDeleteGalleryAlbum(groupId, admin);
  const deleteMediaMutation = useDeleteGalleryMedia(groupId, albumId ?? '', admin);

  const openAlbum = (id: string) => {
    setMediaPage(1);
    setMediaKind('ALL');
    setMediaSearch('');
    setViewerIndex(null);
    void navigate(`${basePath}/${encodeURIComponent(id)}`);
  };

  const backToAlbums = () => {
    setViewerIndex(null);
    void navigate(basePath);
  };

  const handleDownloadMedia = async (media: GalleryMedia) => {
    try {
      await downloadMediaFile(media);
    } catch (err) {
      toast.error(getGalleryErrorMessage(err));
    }
  };

  const handleDeleteAlbumConfirm = async () => {
    if (!deletingAlbum) return;
    const targetId = deletingAlbum.id;
    const wasLastOnPage = albumsQuery.albums.length <= 1 && albumsPage > 1;
    try {
      await deleteAlbumMutation.mutateAsync(targetId);
      toast.success(`آلبوم «${deletingAlbum.title}» حذف شد.`);
      setDeletingAlbum(null);
      if (albumId === targetId) {
        backToAlbums();
      } else if (wasLastOnPage) {
        setAlbumsPage((page) => Math.max(1, page - 1));
      }
    } catch (err) {
      toast.error(getGalleryErrorMessage(err));
    }
  };

  const handleDeleteMedia = async (media: GalleryMedia) => {
    const wasLastOnPage = detailQuery.media.length <= 1 && mediaPage > 1;
    await deleteMediaMutation.mutateAsync(media.id);
    if (wasLastOnPage) {
      setMediaPage((page) => Math.max(1, page - 1));
    }
  };

  const activeAlbum = albumId ? detailQuery.album : null;
  const visibleActiveAlbum = useMemo(
    () =>
      activeAlbum && admin
        ? {
            ...activeAlbum,
            canEdit: false,
            canAddMedia: false,
            canDelete: canModerate && activeAlbum.canDelete,
          }
        : activeAlbum,
    [activeAlbum, admin, canModerate],
  );
  const visibleAlbums = useMemo(
    () =>
      admin
        ? albumsQuery.albums.map((album) => ({
            ...album,
            canEdit: false,
            canAddMedia: false,
            canDelete: canModerate && album.canDelete,
          }))
        : albumsQuery.albums,
    [admin, albumsQuery.albums, canModerate],
  );

  const showAlbumsLoading =
    !albumId && albumsQuery.isPending && albumsQuery.albums.length === 0;
  const showAlbumsError =
    !albumId && albumsQuery.isError && albumsQuery.albums.length === 0;

  const showDetailLoading =
    Boolean(albumId) && detailQuery.isPending && !activeAlbum;
  const isDetailAlbumNotFound =
    Boolean(albumId) &&
    detailQuery.isError &&
    getGalleryErrorCode(detailQuery.error) === 'GALLERY_ALBUM_NOT_FOUND';
  const showDetailError =
    Boolean(albumId) &&
    detailQuery.isError &&
    !isDetailAlbumNotFound &&
    !activeAlbum;

  const canShowHeaderAction =
    !admin &&
    (albumId
      ? Boolean(activeAlbum && activeAlbum.canAddMedia && !activeAlbum.isFrozen)
      : albumsQuery.canCreateAlbum && !albumsQuery.isFrozen);

  return (
    <div className="flex flex-col gap-3 p-4 md:p-0">
      <GroupPageHeader
        title="گالری"
        logo={<ImageIcon className="size-6" />}
        action={
          canShowHeaderAction ? (
            <Button
              tone="secondary"
              radius="md"
              endIcon={<Plus className="size-4" />}
              onClick={() =>
                activeAlbum
                  ? setIsAddMediaOpen(true)
                  : setIsCreateAlbumOpen(true)
              }
              className="shrink-0 bg-secondary-70 hover:bg-secondary-80 max-[400px]:w-8.75 max-[400px]:px-0"
            >
              <span className="max-[400px]:sr-only">
                {activeAlbum ? 'افزودن فایل' : 'افزودن آلبوم'}
              </span>
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-col gap-4 md:gap-6 md:rounded-2xl md:border md:border-secondary-60/70 md:bg-card md:p-5">
        {albumId ? (
          showDetailLoading ? (
            <GallerySkeleton />
          ) : isDetailAlbumNotFound ||
            (!detailQuery.isError && !activeAlbum) ? (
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
          ) : showDetailError ? (
            <ErrorState
              error={detailQuery.error}
              onRetry={() => void detailQuery.refetch()}
              isRetrying={detailQuery.isRefetching}
            />
          ) : activeAlbum ? (
            <AlbumDetailView
              album={visibleActiveAlbum ?? activeAlbum}
              media={detailQuery.media}
              pagination={detailQuery.pagination}
              isFetchingMedia={detailQuery.isFetching}
              kindFilter={mediaKind}
              onKindFilterChange={(next) => {
                setMediaKind(next);
                setMediaPage(1);
                setViewerIndex(null);
              }}
              search={mediaSearch}
              onSearchChange={(next) => {
                setMediaSearch(next);
                setMediaPage(1);
                setViewerIndex(null);
              }}
              onPageChange={(nextPage) => {
                setMediaPage(nextPage);
                setViewerIndex(null);
              }}
              onBack={backToAlbums}
              onAddMedia={() => setIsAddMediaOpen(true)}
              onEditAlbum={() => setEditingAlbum(activeAlbum)}
              onDeleteAlbum={() => setDeletingAlbum(activeAlbum)}
              onSelectMedia={setViewerIndex}
              onDownloadMedia={(media) => void handleDownloadMedia(media)}
            />
          ) : null
        ) : showAlbumsLoading ? (
          <GallerySkeleton />
        ) : showAlbumsError ? (
          <ErrorState
            error={albumsQuery.error}
            onRetry={() => void albumsQuery.refetch()}
            isRetrying={albumsQuery.isRefetching}
          />
        ) : (
          <AlbumsGridView
            albums={visibleAlbums}
            summary={albumsQuery.summary}
            storage={albumsQuery.storage}
            pagination={albumsQuery.pagination}
            isFrozen={albumsQuery.isFrozen}
            canCreateAlbum={albumsQuery.canCreateAlbum}
            search={albumsSearch}
            onSearchChange={(next) => {
              setAlbumsSearch(next);
              setAlbumsPage(1);
            }}
            onPageChange={setAlbumsPage}
            onOpenAlbum={openAlbum}
            onCreateAlbum={() => setIsCreateAlbumOpen(true)}
            onEditAlbum={setEditingAlbum}
            onDeleteAlbum={setDeletingAlbum}
          />
        )}
      </div>

      {!admin && (
        <>
          <CreateAlbumDialog
            groupId={groupId}
            open={isCreateAlbumOpen}
            onOpenChange={setIsCreateAlbumOpen}
            onCreated={openAlbum}
          />

          <EditAlbumDialog
            groupId={groupId}
            album={editingAlbum}
            open={Boolean(editingAlbum)}
            onOpenChange={(nextOpen) => {
              if (!nextOpen) setEditingAlbum(null);
            }}
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(deletingAlbum)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && !deleteAlbumMutation.isPending) {
            setDeletingAlbum(null);
          }
        }}
        title="حذف آلبوم"
        description={
          deletingAlbum
            ? `آیا از حذف آلبوم «${deletingAlbum.title}» و تمام فایل‌های داخل آن مطمئن هستید؟ این عملیات قابل بازگشت نیست.`
            : ''
        }
        confirmLabel="حذف آلبوم"
        loadingText="در حال حذف..."
        isLoading={deleteAlbumMutation.isPending}
        tone="danger"
        onConfirm={() => void handleDeleteAlbumConfirm()}
      />

      {activeAlbum && (
        <>
          {!admin && (
            <AddPhotoDialog
              groupId={groupId}
              albumId={activeAlbum.id}
              albumTitle={activeAlbum.title}
              availableBytes={albumsQuery.storage?.availableBytes}
              maxImageBytes={albumsQuery.storage?.maxImageBytes}
              maxVideoBytes={albumsQuery.storage?.maxVideoBytes}
              open={isAddMediaOpen}
              onOpenChange={setIsAddMediaOpen}
            />
          )}

          <PhotoViewerDialog
            groupId={groupId}
            album={activeAlbum}
            mediaList={detailQuery.media}
            currentIndex={viewerIndex}
            useServerNavigation={
              mediaKind === 'ALL' && mediaSearch.trim().length === 0
            }
            onIndexChange={setViewerIndex}
            onDeleteMedia={handleDeleteMedia}
            onDownloadMedia={(media) => void handleDownloadMedia(media)}
          />
        </>
      )}
    </div>
  );
}
