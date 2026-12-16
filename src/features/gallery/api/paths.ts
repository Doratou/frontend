// Paths are relative to VITE_API_BASE_URL, which already ends with `/api/v1`.
export const galleryAlbumsPath = (groupId: string) =>
  `/groups/${encodeURIComponent(groupId)}/gallery/albums`;

export const galleryAlbumPath = (groupId: string, albumId: string) =>
  `${galleryAlbumsPath(groupId)}/${encodeURIComponent(albumId)}`;

export const galleryAlbumMediaListPath = (groupId: string, albumId: string) =>
  `${galleryAlbumPath(groupId, albumId)}/media`;

export const galleryMediaItemPath = (
  groupId: string,
  albumId: string,
  mediaId: string,
) =>
  `${galleryAlbumMediaListPath(groupId, albumId)}/${encodeURIComponent(mediaId)}`;
