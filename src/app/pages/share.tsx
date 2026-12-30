import { useEffect, useState, useSyncExternalStore } from 'react';
import { ArrowRight, ImagePlus, Trash2, Users } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { LoadingButton } from '@/components/custom/loading-button';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { getValidAccessToken } from '@/features/auth/api/auth-api';
import { useGalleryAlbumsQuery } from '@/features/gallery/api/albums';
import { usePublishSharedPhotos } from '@/features/gallery/api/shared-photos';
import { useGroups } from '@/features/groups/api/get-groups';
import { getApiErrorMessage } from '@/lib/api/error';
import { savePostAuthRedirect } from '@/lib/auth-redirect';
import {
  getAuthenticatedOwnerId,
  subscribeOfflineSession,
} from '@/lib/offline-session';
import {
  clearSharedMediaFiles,
  preserveShareOnLogin,
  readSharedMediaFiles,
  subscribeSharedMedia,
} from '@/lib/shared-media';
import { useAuthStore } from '@/stores/auth-store';
import { formatNumber } from '@/utils/format';

export function Component() {
  const [searchParams] = useSearchParams();
  const batch = searchParams.get('batch') ?? '';
  const ownerId =
    useSyncExternalStore(
      subscribeOfflineSession,
      getAuthenticatedOwnerId,
      () => undefined,
    ) ?? null;
  const authOwner = useAuthStore((state) => state.user?.id ?? null);
  if (authOwner && authOwner !== ownerId) return null;

  return (
    <ShareBatch
      key={JSON.stringify([batch, ownerId])}
      batch={batch}
      ownerId={ownerId}
      shareError={searchParams.get('error') === '1'}
      shareEmpty={searchParams.get('empty') === '1'}
      inboxFull={searchParams.get('full') === '1'}
      setup={searchParams.get('setup') === '1'}
      sessionChanged={searchParams.get('sessionChanged') === '1'}
    />
  );
}

function ShareBatch({
  batch,
  ownerId,
  shareError,
  shareEmpty,
  inboxFull,
  setup,
  sessionChanged,
}: {
  batch: string;
  ownerId: string | null;
  shareError: boolean;
  shareEmpty: boolean;
  inboxFull: boolean;
  setup: boolean;
  sessionChanged: boolean;
}) {
  const navigate = useNavigate();
  const isAuthenticated = ownerId !== null;
  const [previews, setPreviews] = useState<
    { file: File; url: string }[] | null
  >(null);
  const files = previews?.map(({ file }) => file) ?? [];
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [selectedAlbumId, setSelectedAlbumId] = useState('__new__');
  const [newAlbumTitle, setNewAlbumTitle] = useState('');

  useEffect(() => {
    let generation = 0;
    let timer: number | undefined;
    let loaded: { file: File; url: string }[] = [];
    function releasePreviews() {
      window.clearTimeout(timer);
      for (const preview of loaded) URL.revokeObjectURL(preview.url);
      loaded = [];
    }
    function refresh() {
      const current = ++generation;
      releasePreviews();
      setPreviews(null);
      void readSharedMediaFiles(batch, ownerId).then((pending) => {
        if (current !== generation) return;
        loaded = (pending?.files ?? []).map((file) => ({
          file,
          url: URL.createObjectURL(file),
        }));
        setPreviews(loaded);
        if (pending) {
          timer = window.setTimeout(
            refresh,
            Math.max(0, pending.expiresAt - Date.now()),
          );
        }
      });
    }
    const stop = subscribeSharedMedia(refresh);
    return () => {
      generation++;
      stop();
      releasePreviews();
    };
  }, [batch, ownerId]);

  const groupsQuery = useGroups(
    { status: 'ACTIVE', limit: 50 },
    { enabled: isAuthenticated && files.length > 0 },
  );
  const activeGroups = groupsQuery.data?.items ?? [];
  const effectiveGroupId =
    selectedGroupId &&
    activeGroups.some((group) => group.id === selectedGroupId)
      ? selectedGroupId
      : (activeGroups[0]?.id ?? '');

  const albumsQuery = useGalleryAlbumsQuery(
    { groupId: effectiveGroupId, page: 1, limit: 30, sort: 'newest' },
    isAuthenticated,
  );
  const albums = albumsQuery.isPlaceholderData
    ? []
    : (albumsQuery.data?.items ?? []);
  const uploadToGalleryMutation = usePublishSharedPhotos(getValidAccessToken);

  function handleUpload() {
    if (!ownerId || !effectiveGroupId) return;
    const albumId = selectedAlbumId === '__new__' ? undefined : selectedAlbumId;
    if (albumId && !albums.some((album) => album.id === albumId)) return;
    uploadToGalleryMutation.mutate(
      {
        batch,
        ownerId,
        groupId: effectiveGroupId,
        albumId,
        newAlbumTitle:
          newAlbumTitle.trim() ||
          `عکس‌های ارسالی (${new Intl.DateTimeFormat('fa-IR').format(new Date())})`,
      },
      {
        onSuccess: (publishedAlbumId, { groupId, ownerId }) => {
          if (getAuthenticatedOwnerId() !== ownerId) return;
          toast.success('تصاویر با موفقیت به گالری اکیپ اضافه شدند.');
          void navigate(`/group/${groupId}/gallery/${publishedAlbumId}`, {
            replace: true,
          });
        },
        onError: (error) => {
          if (getAuthenticatedOwnerId() !== ownerId) return;
          toast.error(
            getApiErrorMessage(error, {
              fallback:
                error instanceof Error
                  ? error.message
                  : 'آپلود تصاویر انجام نشد. دوباره تلاش کنید.',
            }),
          );
        },
      },
    );
  }

  async function handleDiscard() {
    try {
      await clearSharedMediaFiles(batch, ownerId);
      void navigate('/home/groups', { replace: true });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'پاک کردن تصاویر انجام نشد. دوباره تلاش کنید.',
      );
    }
  }

  async function handleGoToLogin() {
    await preserveShareOnLogin(batch);
    savePostAuthRedirect(`/share?batch=${encodeURIComponent(batch)}`);
    void navigate('/login');
  }

  if (!previews) {
    return (
      <div className="grid min-h-dvh place-items-center bg-background p-4">
        <Spinner className="size-7 text-primary-60" />
      </div>
    );
  }

  return (
    <main
      dir="rtl"
      className="text-primary-90 min-h-dvh bg-background px-4 py-6"
    >
      <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
        <header className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid size-10 place-items-center rounded-2xl bg-primary-60 text-white shadow-sm">
              <ImagePlus className="size-5" />
            </span>
            <div>
              <h1 className="text-primary-90 text-base font-extrabold">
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
            <p className="text-primary-90 text-sm font-bold">
              {setup
                ? 'دوراتو را یک بار باز نگه دارید تا آماده شود، سپس عکس را دوباره از گالری بفرستید.'
                : sessionChanged
                  ? 'حساب در زمان دریافت تغییر کرده است. عکس را دوباره بفرستید.'
                  : inboxFull
                    ? 'فضای عکس‌های در انتظار پر است. ابتدا یک ارسال قبلی را تکمیل یا پاک کنید.'
                    : shareError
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
                  alt={preview.file.name}
                  className="aspect-square w-full rounded-xl object-cover"
                />
              ))}
            </div>
            <p className="text-primary-90 text-sm font-bold">
              برای ارسال تصاویر ابتدا وارد حساب دوراتو شوید.
            </p>
            <Button type="button" onClick={() => void handleGoToLogin()}>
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
                  alt={preview.file.name}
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
                <p className="rounded-xl bg-warning px-3 py-2 text-caption text-warning-foreground">
                  هنوز اکیپ فعالی ندارید. ابتدا یک اکیپ بسازید.
                </p>
              ) : (
                <select
                  id="share-group"
                  disabled={uploadToGalleryMutation.isPending}
                  value={effectiveGroupId}
                  onChange={(e) => {
                    setSelectedGroupId(e.target.value);
                    setSelectedAlbumId('__new__');
                  }}
                  className="text-primary-90 h-10 w-full rounded-xl border border-primary-20 bg-white px-3 text-sm font-semibold outline-hidden focus:border-primary-60"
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
                  disabled={uploadToGalleryMutation.isPending}
                  value={selectedAlbumId}
                  onChange={(e) => setSelectedAlbumId(e.target.value)}
                  className="text-primary-90 h-10 w-full rounded-xl border border-primary-20 bg-white px-3 text-sm outline-hidden focus:border-primary-60"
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
                    disabled={uploadToGalleryMutation.isPending}
                    value={newAlbumTitle}
                    onChange={(e) => setNewAlbumTitle(e.target.value)}
                    placeholder="نام آلبوم جدید (اختیاری)"
                    maxLength={80}
                    className="text-primary-90 h-10 w-full rounded-xl border border-neutral-20 bg-neutral-10/40 px-3 text-sm outline-hidden focus:border-primary-60"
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
                onClick={handleUpload}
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
                disabled={uploadToGalleryMutation.isPending}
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
