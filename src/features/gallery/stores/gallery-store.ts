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
  creatorName: string;
  photos: UploadedGalleryPhotoInput[];
}

interface AddPhotoToAlbumInput {
  groupId: string;
  albumId: string;
  creatorName: string;
  photo: UploadedGalleryPhotoInput;
}

interface DeleteAlbumPhotoInput {
  groupId: string;
  albumId: string;
  photoId: string;
}

interface GalleryStoreState {
  albumsByGroup: Record<string, GalleryAlbum[]>;
  ensureMockSeeded: (groupId: string, seed: GalleryAlbum[]) => void;
  createAlbum: (input: CreateAlbumInput) => GalleryAlbum;
  addPhoto: (input: AddPhotoToAlbumInput) => void;
  deletePhoto: (input: DeleteAlbumPhotoInput) => void;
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

      ensureMockSeeded: (groupId, seed) => {
        if (get().albumsByGroup[groupId]) return;
        set((state) => ({
          albumsByGroup: {
            ...state.albumsByGroup,
            [groupId]: seed,
          },
        }));
      },

      createAlbum: ({ groupId, title, description, creatorName, photos }) => {
        const albumId = `album-${createLocalId()}`;
        const now = Date.now();
        const creator = { id: 'me', name: creatorName };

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

        set((state) => ({
          albumsByGroup: {
            ...state.albumsByGroup,
            [groupId]: [newAlbum, ...(state.albumsByGroup[groupId] ?? [])],
          },
        }));

        return newAlbum;
      },

      addPhoto: ({ groupId, albumId, creatorName, photo }) => {
        const now = Date.now();
        const creator = { id: 'me', name: creatorName };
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

        set((state) => ({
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
        }));
      },

      deletePhoto: ({ groupId, albumId, photoId }) => {
        set((state) => {
          const albums = state.albumsByGroup[groupId];
          if (!albums) return state;

          return {
            albumsByGroup: {
              ...state.albumsByGroup,
              [groupId]: albums.map((album) => {
                if (album.id !== albumId) return album;
                const target = album.photos.find((p) => p.id === photoId);
                if (target) revokeIfBlob(target.url);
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
              }),
            },
          };
        });
      },
    }),
    {
      name: 'dorato-gallery-albums',
      version: 2,
      migrate: () => ({ albumsByGroup: {} }),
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
        return { albumsByGroup };
      },
    },
  ),
);
