import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, ImagePlus, Trash2, Users } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { LoadingButton } from '@/components/custom/loading-button';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import {
  createGalleryAlbum,
  getGalleryAlbums,
} from '@/features/gallery/api/albums';
import {
  addGalleryMedia,
  deleteUnboundGalleryAttachment,
  uploadGalleryFile,
} from '@/features/gallery/api/media';
import { galleryKeys } from '@/features/gallery/api/query-keys';
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_PHOTO_FILE_SIZE_BYTES,
} from '@/features/gallery/schemas';
import { useGroups } from '@/features/groups/api/get-groups';
import { savePostAuthRedirect } from '@/lib/auth-redirect';
import { getApiErrorMessage } from '@/lib/api/error';
import {
  clearSharedMediaFiles,
  readSharedMediaFiles,
} from '@/lib/shared-media';
import { useAuthStore } from '@/stores/auth-store';
import { formatNumber } from '@/utils/format';

const ALLOWED_IMAGE_MIME_SET = new Set<string>(ACCEPTED_IMAGE_TYPES);

export function Component() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated' && Boolean(state.user),
  );
  const [files, setFiles] = useState<File[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(true);
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [selectedAlbumId, setSelectedAlbumId] = useState('__new__');
  const [newAlbumTitle, setNewAlbumTitle] = useState('');

  const shareError = searchParams.get('error') === '1';
  const shareEmpty = searchParams.get('empty') === '1';

  useEffect(() => {
    let active = true;
    void readSharedMediaFiles()
      .then((loaded) => {
        if (active) setFiles(loaded);
      })
      .finally(() => {
        if (active) setLoadingFiles(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const previews = useMemo(
    () =>
      files.map((file) => ({
        name: file.name,
        url: URL.createObjectURL(file),
      })),
    [files],
  );

  useEffect(() => {
    return () => {
      for (const preview of previews) URL.revokeObjectURL(preview.url);
    };
  }, [previews]);

  const groupsQuery = useGroups(
    { status: 'ACTIVE', limit: 50 },
    { enabled: isAuthenticated },
  );
  const activeGroups = groupsQuery.data?.items ?? [];

  const effectiveGroupId =
    selectedGroupId && activeGroups.some((g) => g.id === selectedGroupId)
      ? selectedGroupId
      : (activeGroups[0]?.id ?? '');

  const albumsQuery = useQuery({
    queryKey: galleryKeys.albumsList(effectiveGroupId, {
      page: 1,
      limit: 30,
      sort: 'newest',
    }),
    queryFn: ({ signal }) =>
      getGalleryAlbums(
        { groupId: effectiveGroupId, page: 1, limit: 30, sort: 'newest' },
        signal,
      ),
    enabled: Boolean(isAuthenticated && effectiveGroupId),
  });
  const albums = albumsQuery.data?.items ?? [];

  const uploadToGalleryMutation = useMutation({
    mutationFn: async () => {
      if (!effectiveGroupId || files.length === 0) {
        throw new Error('لطفاً یک اکیپ انتخاب کنید.');
      }

      const validFiles = files.filter(
        (file) =>
          ALLOWED_IMAGE_MIME_SET.has(file.type) &&
          file.size > 0 &&
          file.size <= MAX_PHOTO_FILE_SIZE_BYTES,
      );
      if (validFiles.length === 0) {
        throw new Error(
          'فقط تصاویر JPG، PNG و WebP تا حداکثر ۱۰ مگابایت مجاز هستند.',
        );
      }

      const uploadedIds: number[] = [];
      try {
        const uploadedItems = await Promise.all(
          validFiles.map(async (file) => {
            const uploaded = await uploadGalleryFile({
              file,
              type: 'GALLERY_IMAGE',
              groupId: effectiveGroupId,
            });
            uploadedIds.push(uploaded.id);
            return {
              attachmentId: uploaded.id,
              title:
                file.name.replace(/\.[^/.]+$/, '').slice(0, 80) ||
                'عکس اشتراک‌گذاری‌شده',
              description: '',
            };
          }),
        );

        if (selectedAlbumId === '__new__' || !selectedAlbumId) {
          const title =
            newAlbumTitle.trim() ||
            `عکس‌های ارسالی (${new Intl.DateTimeFormat('fa-IR').format(new Date())})`;
          const album = await createGalleryAlbum({
            groupId: effectiveGroupId,
            title,
            items: uploadedItems,
          });
          return album.id;
        }

        await addGalleryMedia({
          groupId: effectiveGroupId,
          albumId: selectedAlbumId,
          items: uploadedItems,
        });
        return selectedAlbumId;
      } catch (error) {
        if (uploadedIds.length > 0) {
          void Promise.allSettled(
            uploadedIds.map((id) => deleteUnboundGalleryAttachment(id)),
          );
        }
        throw error;
      }
    },
    onSuccess: async (albumId) => {
      await Promise.all([
        clearSharedMediaFiles(),
        queryClient.invalidateQueries({
          queryKey: galleryKeys.albums(effectiveGroupId),
        }),
        queryClient.invalidateQueries({
          queryKey: galleryKeys.album(effectiveGroupId, albumId),
        }),
      ]);
      toast.success('تصاویر با موفقیت به گالری اکیپ اضافه شدند.');
      void navigate(`/group/${effectiveGroupId}/gallery/${albumId}`, {
        replace: true,
      });
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, {
          fallback: 'آپلود تصاویر انجام نشد. دوباره تلاش کنید.',
        }),
      );
    },
  });

  const handleDiscard = async () => {
    await clearSharedMediaFiles();
    setFiles([]);
    void navigate('/home/groups', { replace: true });
  };

  const handleGoToLogin = () => {
    savePostAuthRedirect('/share');
    void navigate('/login');
  };

  if (loadingFiles) {
    return (
      <div className="grid min-h-dvh place-items-center bg-[#f5f4ff] p-4">
        <Spinner className="size-7 text-primary-60" />
      </div>
    );
  }

  return (
    <main dir="rtl" className="min-h-dvh bg-[#f5f4ff] px-4 py-6 text-primary-90">
      <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
        <header className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid size-10 place-items-center rounded-2xl bg-primary-60 text-white shadow-sm">
              <ImagePlus className="size-5" />
            </span>
            <div>
              <h1 className="text-base font-extrabold text-primary-90">
                ارسال تصویر به دوراتو
              </h1>
              <p className="text-caption text-neutral-60">
                {files.length > 0
                  ? `${formatNumber(files.length)} تصویر دریافت شد`
                  : 'تصویری برای ارسال موجود نیست'}
              </p>
            </div>
          </div>
          <Link
            to={isAuthenticated ? '/home' : '/login'}
            className="inline-flex items-center gap-1 rounded-xl border border-primary-20 bg-white px-3 py-1.5 text-caption font-bold text-primary-70"
          >
            <ArrowRight className="size-3.5" />
            <span>بازگشت</span>
          </Link>
        </header>

        {files.length === 0 ? (
          <section className="flex flex-col items-center gap-3 rounded-3xl border border-primary-20 bg-white p-6 text-center shadow-xs">
            <ImagePlus className="size-10 text-primary-40" />
            <p className="text-sm font-bold text-primary-90">
              {shareError
                ? 'دریافت تصویر از برنامهٔ دیگر ناموفق بود.'
                : shareEmpty
                  ? 'تصویر معتبری (JPG، PNG یا WebP تا ۱۰ مگابایت) دریافت نشد.'
                  : 'هنوز عکسی به اشتراک گذاشته نشده است.'}
            </p>
            <p className="text-caption leading-6 text-neutral-60">
              از گالری یا پیام‌رسان گوشی روی عکس دلخواه بزنید و گزینهٔ
              «اشتراک‌گذاری ← دوراتو» را انتخاب کنید.
            </p>
            <Button
              type="button"
              onClick={() =>
                void navigate(isAuthenticated ? '/home/groups' : '/login')
              }
            >
              {isAuthenticated ? 'رفتن به اکیپ‌ها' : 'ورود به حساب'}
            </Button>
          </section>
        ) : !isAuthenticated ? (
          <section className="flex flex-col gap-3 rounded-3xl border border-primary-20 bg-white p-5 text-center shadow-xs">
            <div className="grid grid-cols-3 gap-2">
              {previews.slice(0, 6).map((preview) => (
                <img
                  key={preview.url}
                  src={preview.url}
                  alt={preview.name}
                  className="aspect-square w-full rounded-xl object-cover"
                />
              ))}
            </div>
            <p className="text-sm font-bold text-primary-90">
              برای ارسال تصاویر ابتدا وارد حساب دوراتو شوید.
            </p>
            <Button type="button" onClick={handleGoToLogin}>
              ورود به حساب
            </Button>
          </section>
        ) : (
          <section className="flex flex-col gap-4 rounded-3xl border border-primary-20 bg-white p-5 shadow-xs">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {previews.map((preview) => (
                <img
                  key={preview.url}
                  src={preview.url}
                  alt={preview.name}
                  className="aspect-square w-full rounded-xl border border-neutral-20 object-cover"
                />
              ))}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="share-group"
                className="flex items-center gap-1.5 text-caption font-bold text-primary-80"
              >
                <Users className="size-4 text-primary-60" />
                <span>انتخاب اکیپ</span>
              </label>
              {groupsQuery.isLoading ? (
                <div className="flex h-10 items-center justify-center rounded-xl border border-neutral-20">
                  <Spinner className="size-4 text-primary-60" />
                </div>
              ) : groupsQuery.isError ? (
                <div className="flex items-center justify-between gap-2 rounded-xl bg-danger-10 px-3 py-2 text-caption text-danger-60">
                  <span>دریافت لیست اکیپ‌ها انجام نشد.</span>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void groupsQuery.refetch()}
                  >
                    تلاش مجدد
                  </Button>
                </div>
              ) : activeGroups.length === 0 ? (
                <p className="rounded-xl bg-amber-50 px-3 py-2 text-caption text-amber-800">
                  هنوز اکیپ فعالی ندارید. ابتدا یک اکیپ بسازید.
                </p>
              ) : (
                <select
                  id="share-group"
                  value={effectiveGroupId}
                  onChange={(e) => {
                    setSelectedGroupId(e.target.value);
                    setSelectedAlbumId('__new__');
                  }}
                  className="h-10 w-full rounded-xl border border-primary-20 bg-white px-3 text-sm font-semibold text-primary-90 outline-hidden focus:border-primary-60"
                >
                  {activeGroups.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.title}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {effectiveGroupId && (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="share-album"
                  className="text-caption font-bold text-primary-80"
                >
                  مقصد در گالری اکیپ
                </label>
                {albumsQuery.isError && (
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-danger-10 px-3 py-2 text-caption text-danger-60">
                    <span>دریافت آلبوم‌های موجود انجام نشد.</span>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void albumsQuery.refetch()}
                    >
                      تلاش مجدد
                    </Button>
                  </div>
                )}
                <select
                  id="share-album"
                  value={selectedAlbumId}
                  onChange={(e) => setSelectedAlbumId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-primary-20 bg-white px-3 text-sm text-primary-90 outline-hidden focus:border-primary-60"
                >
                  <option value="__new__">ساخت آلبوم جدید</option>
                  {albums.map((album) => (
                    <option key={album.id} value={album.id}>
                      {album.title}
                    </option>
                  ))}
                </select>
                {selectedAlbumId === '__new__' && (
                  <input
                    type="text"
                    value={newAlbumTitle}
                    onChange={(e) => setNewAlbumTitle(e.target.value)}
                    placeholder="نام آلبوم جدید (اختیاری)"
                    maxLength={80}
                    className="h-10 w-full rounded-xl border border-neutral-20 bg-neutral-10/40 px-3 text-sm text-primary-90 outline-hidden focus:border-primary-60"
                  />
                )}
              </div>
            )}

            <div className="flex flex-col gap-2 pt-1">
              <LoadingButton
                type="button"
                disabled={!effectiveGroupId}
                isLoading={uploadToGalleryMutation.isPending}
                loadingText="در حال آپلود در گالری…"
                onClick={() => uploadToGalleryMutation.mutate()}
                startIcon={<ImagePlus className="size-4" />}
                className="w-full"
              >
                افزودن به گالری اکیپ
              </LoadingButton>

              <p className="text-center text-[11px] text-neutral-60">
                برای ثبت فیش یا فاکتور دنگ، از دکمهٔ دوربین داخل فرم دنگ استفاده
                کنید.
              </p>

              <Button
                type="button"
                variant="ghost"
                onClick={() => void handleDiscard()}
                startIcon={<Trash2 className="size-4" />}
                className="w-full text-danger-50 hover:bg-danger-10 hover:text-danger-60"
              >
                انصراف و پاک کردن تصاویر
              </Button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default Component;
