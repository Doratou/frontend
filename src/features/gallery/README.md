# گالری (`gallery`)

بخش گالری گروه (مسیرهای `/group/:groupId/gallery` و `/group/:groupId/gallery/:albumId` در `src/app/pages/group/gallery.tsx`) شامل فهرست آلبوم‌ها، نمایش ظرفیت فضای اکیپ، ساخت/ویرایش/حذف آلبوم، استودیوی آپلود چندفایلی (عکس و ویدیو MP4 همراه با تولید پوستر خودکار)، فیلتر و جستجوی سرور، چیدمان Pinterest-Masonry، نمایشگر تمام‌صفحه (عکس و ویدیو)، ذخیرهٔ چرخش، ویرایش متادیتای رسانه، دانلود اصل فایل و حذف رسانه است.

## ساختار فایل‌ها

- `types.ts` — مدل‌های دامنه (`GalleryAlbum`، `GalleryMedia`، `GalleryCreator`، `GallerySummary`، `GalleryStorage` و ورودی‌های عملیات).
- `schemas.ts` — محدودیت طول عنوان/توضیحات (`۲۰۰`/`۲۰۰۰`)، حجم و فرمت فایل (`JPG/PNG/WebP` تا ۱۰ مگابایت، `MP4` تا ۵۰ مگابایت) و schemaهای فرم.
- `format.ts` — قالب‌بندی تاریخ/ساعت شمسی، حجم فایل، مدت ویدیو، برچسب تعداد و `createLocalId`.
- `styles.ts` — گرادیان مشترک پوشش متنی روی فایل‌ها.
- `api/`
  - `paths.ts` — مسیر اندپوینت‌های `/groups/:groupID/gallery/albums` و `/media`.
  - `schemas.ts` — اعتبارسنجی Zod برای پاسخ‌های بک‌اند.
  - `mappers.ts` — تبدیل DTOهای بک‌اند به مدل‌های داخلی.
  - `contracts.ts` — unwrap پوشش `{ success: true, data }` و parserهای نهایی.
  - `gallery-error.ts` — نگاشت کدهای خطای اختصاصی گالری (`GALLERY_*`، `GROUP_STORAGE_CAPACITY` و ...) به پیام‌های فارسی.
  - `query-keys.ts` — کلیدهای مشترک از `ROOT_QUERY_KEYS`.
  - `albums.ts` — عملیات و هوک‌های لیست، دریافت، ساخت، ویرایش و حذف آلبوم.
  - `media.ts` — عملیات و هوک‌های لیست، جزئیات، انتشار، ویرایش، حذف، آپلود (`POST /attachments/upload`) و دانلود (`GET /attachments/:id/download`).
- `hooks/`
  - `use-gallery-albums.ts` — هوک‌های `useGalleryAlbums`، `useAlbumDetail` و `useGalleryMediaDetail` همراه با غنی‌سازی اطلاعات سازنده از کش اعضای گروه.
  - `use-photo-drafts.ts` — مدیریت صف پیش‌نویس‌های عکس و ویدیو، بررسی سهمیه فضا، بهینه‌سازی تصویر، استخراج پوستر ویدیو، آپلود، انتشار تکی/گروهی و پاک‌سازی آپلودهای ناموفق.
- `components/`
  - `GalleryView.tsx`، `GalleryFormDialog.tsx`، `GalleryCreatorAvatar.tsx`، `GalleryThumbnail.tsx`، `PinterestMasonry.tsx`.
  - `albums/` — `AlbumsGridView.tsx`، `AlbumCard.tsx`، `AlbumCoverCollage.tsx`، `AlbumDetailView.tsx`، `AlbumShowcaseHeader.tsx`، `CreateAlbumDialog.tsx`، `EditAlbumDialog.tsx`.
  - `add-photo/` — `AddPhotoDialog.tsx`، `PhotoDraftsRail.tsx`، `PhotoDraftEditor.tsx`، `PhotoUploadDropzone.tsx`، `photo-draft-types.ts`.
  - `viewer/` — `PhotoViewerDialog.tsx`، `PhotoViewerTopBar.tsx`، `PhotoViewerOverlays.tsx`، `EditMediaDialog.tsx`.
- `utils/`
  - `enhance-image.ts` و `enhance-image.worker.ts` — صف بهبود تصویر و اجرای آن در Worker با fallback به main thread.
  - `enhance-image-core.ts`، `image-analysis.ts`، `webgl-enhance.ts` — کوچک‌سازی با Pica، تحلیل تصویر، پردازش WebGL2 و fallback CPU.
  - `video-poster.ts` — استخراج بهترین‌تلاش پوستر JPEG از فایل MP4 در مرورگر.
  - `download-photo.ts` — دانلود اصل فایل پیوست با هدرهای احراز هویت.
