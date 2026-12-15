import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createLocalId } from '@/features/gallery/format';
import type {
  GalleryAlbum,
  GalleryPhoto,
  UploadedGalleryPhotoInput,
} from '@/features/gallery/types';

export const DEFAULT_GROUP_ALBUM_ID = 'group-photos';

interface CreateAlbumInput {
  groupId: string;
  title: string;
  description?: string;
  creatorId?: string;
  creatorName: string;
  creatorAvatarUrl?: string | null;
  photos: UploadedGalleryPhotoInput[];
}

interface AddPhotoToAlbumInput {
  groupId: string;
  albumId: string;
  creatorId?: string;
  creatorName: string;
  creatorAvatarUrl?: string | null;
  photo: UploadedGalleryPhotoInput;
}

interface DeleteAlbumPhotoInput {
  groupId: string;
  albumId: string;
  photoId: string;
}

interface PhotoMetadata {
  title: string;
  description?: string;
}

interface GalleryStoreState {
  albumsByGroup: Record<string, GalleryAlbum[]>;
  photoMetaByAttachmentId: Record<number, PhotoMetadata>;
  ensureMockSeeded: (groupId: string, seed: GalleryAlbum[]) => void;
  createAlbum: (input: CreateAlbumInput) => GalleryAlbum;
  addPhoto: (input: AddPhotoToAlbumInput) => void;
  deletePhoto: (input: DeleteAlbumPhotoInput) => void;
  deletePhotoMeta: (attachmentId: number) => void;
}

function revokeIfBlob(url: string | null | undefined) {
  if (url?.startsWith('blob:')) {
    URL.revokeObjectURL(url);
  }
}

// ponytail: album metadata (title/description/photo grouping) stays local until backend adds album endpoints.
export const useGalleryStore = create<GalleryStoreState>()(
  persist(
    (set, get) => ({
      albumsByGroup: {},
      photoMetaByAttachmentId: {},

      ensureMockSeeded: (groupId, seed) => {
        if (get().albumsByGroup[groupId]) return;
        set((state) => ({
          albumsByGroup: {
            ...state.albumsByGroup,
            [groupId]: seed,
          },
        }));
      },

      createAlbum: ({
        groupId,
        title,
        description,
        creatorId,
        creatorName,
        creatorAvatarUrl,
        photos,
      }) => {
        const albumId = `album-${createLocalId()}`;
        const now = Date.now();
        const creator = {
          id: creatorId ?? 'me',
          name: creatorName,
          avatarUrl: creatorAvatarUrl,
        };

        const mappedPhotos: GalleryPhoto[] = photos.map((photo, index) => ({
          id: `photo-${photo.attachmentId ?? createLocalId()}-${index}`,
          albumId,
          attachmentId: photo.attachmentId,
          originalFilename: photo.originalFilename,
          title: photo.title,
          description: photo.description,
          url: photo.url,
          creator,
          createdAt: now + index,
        }));

        const newAlbum: GalleryAlbum = {
          id: albumId,
          groupId,
          title: title.trim(),
          description: description?.trim() || undefined,
          coverUrl: mappedPhotos[0]?.url ?? null,
          creator,
          createdAt: now,
          photos: mappedPhotos,
        };

        set((state) => {
          const nextMeta = { ...state.photoMetaByAttachmentId };
          for (const photo of mappedPhotos) {
            if (photo.attachmentId) {
              nextMeta[photo.attachmentId] = {
                title: photo.title,
                description: photo.description,
              };
            }
          }
          return {
            albumsByGroup: {
              ...state.albumsByGroup,
              [groupId]: [newAlbum, ...(state.albumsByGroup[groupId] ?? [])],
            },
            photoMetaByAttachmentId: nextMeta,
          };
        });

        return newAlbum;
      },

      addPhoto: ({
        groupId,
        albumId,
        creatorId,
        creatorName,
        creatorAvatarUrl,
        photo,
      }) => {
        const now = Date.now();
        const creator = {
          id: creatorId ?? 'me',
          name: creatorName,
          avatarUrl: creatorAvatarUrl,
        };
        const added: GalleryPhoto = {
          id: `photo-${photo.attachmentId ?? 'local'}-${createLocalId()}`,
          albumId,
          attachmentId: photo.attachmentId,
          originalFilename: photo.originalFilename,
          title: photo.title,
          description: photo.description,
          url: photo.url,
          creator,
          createdAt: now,
        };

        set((state) => {
          const nextMeta =
            photo.attachmentId != null
              ? {
                  ...state.photoMetaByAttachmentId,
                  [photo.attachmentId]: {
                    title: photo.title,
                    description: photo.description,
                  },
                }
              : state.photoMetaByAttachmentId;

          return {
            albumsByGroup: {
              ...state.albumsByGroup,
              [groupId]: (state.albumsByGroup[groupId] ?? []).map((album) =>
                album.id === albumId
                  ? {
                      ...album,
                      coverUrl: album.coverUrl ?? added.url,
                      photos: [added, ...album.photos],
                    }
                  : album,
              ),
            },
            photoMetaByAttachmentId: nextMeta,
          };
        });
      },

      deletePhoto: ({ groupId, albumId, photoId }) => {
        set((state) => {
          const albums = state.albumsByGroup[groupId];
          if (!albums) return state;

          let deletedAttachmentId: number | undefined;
          const nextAlbums = albums.map((album) => {
            if (album.id !== albumId) return album;
            const target = album.photos.find((p) => p.id === photoId);
            if (target) {
              revokeIfBlob(target.url);
              deletedAttachmentId = target.attachmentId;
            }
            const nextPhotos = album.photos.filter((p) => p.id !== photoId);
            const nextCover =
              album.coverUrl === target?.url
                ? (nextPhotos[0]?.url ?? null)
                : album.coverUrl;
            return {
              ...album,
              coverUrl: nextCover,
              photos: nextPhotos,
            };
          });

          const nextMeta = { ...state.photoMetaByAttachmentId };
          if (deletedAttachmentId != null) {
            delete nextMeta[deletedAttachmentId];
          }

          return {
            albumsByGroup: {
              ...state.albumsByGroup,
              [groupId]: nextAlbums,
            },
            photoMetaByAttachmentId: nextMeta,
          };
        });
      },

      deletePhotoMeta: (attachmentId) => {
        set((state) => {
          if (!(attachmentId in state.photoMetaByAttachmentId)) return state;
          const nextMeta = { ...state.photoMetaByAttachmentId };
          delete nextMeta[attachmentId];
          return { photoMetaByAttachmentId: nextMeta };
        });
      },
    }),
    {
      name: 'dorato-gallery-albums',
      version: 3,
      migrate: (persisted) => {
        const prev = persisted as Partial<GalleryStoreState> | undefined;
        return {
          albumsByGroup: prev?.albumsByGroup ?? {},
          photoMetaByAttachmentId: prev?.photoMetaByAttachmentId ?? {},
        };
      },
      partialize: (state) => {
        // Blob object URLs expire across reloads; drop transient entries before writing localStorage.
        const albumsByGroup: Record<string, GalleryAlbum[]> = {};
        for (const [groupId, albums] of Object.entries(state.albumsByGroup)) {
          albumsByGroup[groupId] = albums.map((album) => {
            const persistedPhotos = album.photos.filter(
              (photo) => !photo.url.startsWith('blob:'),
            );
            return {
              ...album,
              coverUrl:
                album.coverUrl && !album.coverUrl.startsWith('blob:')
                  ? album.coverUrl
                  : (persistedPhotos[0]?.url ?? null),
              photos: persistedPhotos,
            };
          });
        }
        return {
          albumsByGroup,
          photoMetaByAttachmentId: state.photoMetaByAttachmentId,
        };
      },
    },
  ),
);
