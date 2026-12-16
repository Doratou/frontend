# گالری (`gallery`)

بخش گالری گروه (مسیرهای `/group/:groupId/gallery` و `/group/:groupId/gallery/:albumId` در `src/app/pages/group/gallery.tsx`) شامل فهرست آلبوم‌ها، ساخت آلبوم، استودیوی آپلود چندعکسی با پیش‌نویس جداگانه برای هر عکس، چیدمان Pinterest-Masonry، نمایشگر تمام‌صفحه، دانلود و حذف عکس است.

## ساختار فایل‌ها

- `types.ts` — مدل‌های دامنه (`GalleryAlbum`، `GalleryPhoto`، `GalleryCreator` و ورودی آپلود).
- `schemas.ts` — محدودیت طول عنوان/توضیحات، حجم و فرمت فایل و schemaهای فرم ساخت آلبوم و افزودن عکس.
- `format.ts` — قالب‌بندی تاریخ/ساعت شمسی، حجم فایل، برچسب تعداد و `createLocalId`.
- `styles.ts` — گرادیان مشترک پوشش متنی روی عکس‌ها.
- `stores/gallery-store.ts` — گروه‌بندی آلبوم‌ها و متادیتای عکس‌ها (Zustand + persist) و `DEFAULT_GROUP_ALBUM_ID`.
- `api/`
  - `query-keys.ts` — کلیدهای مشترک از `ROOT_QUERY_KEYS` (`gallery`، `galleryAttachments`).
  - `gallery-attachments.ts` — دریافت صفحه‌بندی‌شدهٔ پیوست‌های `GALLERY_IMAGE`، آپلود تک‌عکس، دریافت blob دانلود، حذف پیوست و mutationهای مربوط.
- `hooks/`
  - `use-gallery-albums.ts` — ترکیب آلبوم‌های محلی با پیوست‌های سرور، رزولوشن سازنده از کش اعضای گروه و حذف عکس.
  - `use-photo-drafts.ts` — مدیریت صف پیش‌نویس‌های آپلود، اعتبارسنجی، بهینه‌سازی و انتشار مرحله‌ای.
- `components/`
  - `GalleryView.tsx`، `GalleryFormDialog.tsx`، `GalleryCreatorAvatar.tsx`، `PinterestMasonry.tsx` — نمای اصلی گالری، فرم پایهٔ مودال‌ها، آواتار سازنده و چیدمان Masonry.
  - `albums/` — `AlbumsGridView.tsx`، `AlbumCard.tsx`، `AlbumCoverCollage.tsx`، `AlbumDetailView.tsx`، `AlbumShowcaseHeader.tsx`، `CreateAlbumDialog.tsx`.
  - `add-photo/` — `AddPhotoDialog.tsx`، `PhotoDraftsRail.tsx`، `PhotoDraftEditor.tsx`، `PhotoUploadDropzone.tsx`، `photo-draft-types.ts`.
  - `viewer/` — `PhotoViewerDialog.tsx`، `PhotoViewerTopBar.tsx`، `PhotoViewerOverlays.tsx`.
- `utils/`
  - `enhance-image.ts` و `enhance-image.worker.ts` — صف بهبود تصویر و اجرای آن در Worker با fallback به main thread.
  - `enhance-image-core.ts`، `image-analysis.ts`، `webgl-enhance.ts` — کوچک‌سازی با Pica، تحلیل تصویر، پردازش WebGL2 و fallback CPU.
  - `download-photo.ts` — دانلود امن پیوست با blob و هدرهای احراز هویت، یا لینک مستقیم.

## نکته‌های طراحی

- متادیتای آلبوم (عنوان، توضیحات و گروه‌بندی عکس‌ها) تا اضافه‌شدن endpoint آلبوم در بک‌اند به‌صورت محلی در `gallery-store` می‌ماند؛ عکس‌های سرور از روی `attachmentId` با فهرست پیوست‌ها همگام می‌شوند.
- فقط URLهای غیر-blob در `localStorage` ذخیره می‌شوند. URLهای امضاشدهٔ سرور ممکن است منقضی شوند، بنابراین هنگام دریافت فهرست پیوست‌ها با `attachmentId` تازه‌سازی می‌شوند.
- آپلود عکس در آلبوم محلی انجام می‌شود ولی خود فایل با `POST /attachments/upload` به‌عنوان `GALLERY_IMAGE` ذخیره می‌شود؛ عکس‌های بدون آلبوم در آلبوم پیش‌فرض «عکس‌های اکیپ» نمایش داده می‌شوند.
- بهبود تصویر بهترین‌تلاش است: خطای decode/Worker نباید انتشار عکس اصلی را متوقف کند.
