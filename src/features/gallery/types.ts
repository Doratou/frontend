export type GalleryViewMode = 'masonry' | 'grid';

export interface GalleryCreator {
  id: string;
  name: string;
  avatarUrl?: string | null;
}

export interface GalleryPhoto {
  id: string;
  albumId: string;
  attachmentId?: number;
  originalFilename?: string;
  mimeType?: string;
  title: string;
  description?: string;
  url: string;
  creator: GalleryCreator;
  createdAt: number;
}

export interface GalleryAlbum {
  id: string;
  groupId: string;
  title: string;
  description?: string;
  coverUrl: string | null;
  creator: GalleryCreator;
  createdAt: number;
  photos: GalleryPhoto[];
}

export interface UploadedGalleryPhotoInput {
  attachmentId?: number;
  originalFilename: string;
  mimeType?: string;
  url: string;
  title: string;
  description?: string;
}
