import { useEffect, useRef, useState, type DragEvent } from 'react';
import {
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  Plus,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { TextField } from '@/components/custom/text-field';
import { TextareaField } from '@/components/custom/textarea-field';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { useUploadSinglePhoto } from '@/features/gallery/api/gallery-attachments';
import {
  createLocalId,
  formatFileSizeMb,
  stripFileExtension,
} from '@/features/gallery/format';
import {
  ACCEPTED_IMAGE_TYPES,
  addPhotoSchema,
  MAX_PHOTO_DESCRIPTION_LENGTH,
  MAX_PHOTO_FILE_SIZE_BYTES,
  MAX_PHOTO_TITLE_LENGTH,
} from '@/features/gallery/schemas';
import { useGalleryStore } from '@/features/gallery/stores/gallery-store';
import { enhanceGalleryImage } from '@/features/gallery/utils/enhance-image';
import { getApiErrorMessage } from '@/lib/api/error';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { formatNumber } from '@/utils/format';

interface AddPhotoDialogProps {
  groupId: string;
  albumId: string;
  albumTitle: string;
  mockup?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type DraftStatus = 'draft' | 'publishing' | 'published';

interface PhotoDraft {
  id: string;
  file: File;
  previewUrl: string;
  title: string;
  description: string;
  status: DraftStatus;
  titleError?: string;
  descriptionError?: string;
}

function isAcceptedImageFile(file: File): boolean {
  return (
    ACCEPTED_IMAGE_TYPES.includes(
      file.type as (typeof ACCEPTED_IMAGE_TYPES)[number],
    ) ||
    file.type === 'image/jpg' ||
    (file.type === '' && /\.(jpe?g|png)$/i.test(file.name))
  );
}

export function AddPhotoDialog({
  groupId,
  albumId,
  albumTitle,
  mockup = false,
  open,
  onOpenChange,
}: AddPhotoDialogProps) {
  const addPhoto = useGalleryStore((s) => s.addPhoto);
  const currentUser = useAuthStore((s) => s.user);
  const uploadPhoto = useUploadSinglePhoto(groupId);

  const [drafts, setDrafts] = useState<PhotoDraft[]>([]);
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef<Set<string>>(new Set());

  const revokeAllPreviews = () => {
    for (const url of previewUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    previewUrlsRef.current.clear();
  };

  useEffect(() => {
    const urls = previewUrlsRef.current;
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
      urls.clear();
    };
  }, []);

  const activeDraft =
    drafts.find((draft) => draft.id === activeDraftId) ?? null;
  const isPublishing =
    drafts.some((draft) => draft.status === 'publishing') ||
    uploadPhoto.isPending;
  const publishedCount = drafts.filter((d) => d.status === 'published').length;
  const remainingDraftsCount = drafts.filter(
    (d) => d.status !== 'published',
  ).length;
  const hasDrafts = drafts.length > 0;
  const allPublished = hasDrafts && remainingDraftsCount === 0;

  const handleClose = (nextOpen: boolean) => {
    if (isPublishing) return;
    if (!nextOpen) {
      revokeAllPreviews();
      setDrafts([]);
      setActiveDraftId(null);
      setIsDragging(false);
    }
    onOpenChange(nextOpen);
  };

  const addFilesAsDrafts = (incoming: FileList | null) => {
    if (isPublishing || !incoming || incoming.length === 0) return;

    const created: PhotoDraft[] = [];
    for (const file of Array.from(incoming)) {
      if (!isAcceptedImageFile(file)) {
        toast.error(`فرمت فایل «${file.name}» مجاز نیست (فقط JPG یا PNG).`);
        continue;
      }
      if (file.size > MAX_PHOTO_FILE_SIZE_BYTES) {
        toast.error(`حجم فایل «${file.name}» بیشتر از ۱۰ مگابایت است.`);
        continue;
      }
      const previewUrl = URL.createObjectURL(file);
      previewUrlsRef.current.add(previewUrl);
      created.push({
        id: createLocalId(),
        file,
        previewUrl,
        title: stripFileExtension(file.name).slice(0, MAX_PHOTO_TITLE_LENGTH),
        description: '',
        status: 'draft',
      });
    }

    const firstCreated = created[0];
    if (!firstCreated) return;

    setDrafts((prev) => [...prev, ...created]);
    setActiveDraftId((prevActive) => {
      const stillEditable = drafts.some(
        (d) => d.id === prevActive && d.status === 'draft',
      );
      return stillEditable ? prevActive : firstCreated.id;
    });
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    addFilesAsDrafts(event.dataTransfer.files);
  };

  const updateActiveDraft = (
    patch: Partial<
      Pick<
        PhotoDraft,
        'title' | 'description' | 'titleError' | 'descriptionError'
      >
    >,
  ) => {
    if (!activeDraftId) return;
    setDrafts((prev) =>
      prev.map((draft) =>
        draft.id === activeDraftId ? { ...draft, ...patch } : draft,
      ),
    );
  };

  const removeDraft = (draftId: string) => {
    if (isPublishing) return;
    const targetIndex = drafts.findIndex((d) => d.id === draftId);
    const target = drafts[targetIndex];
    if (!target) return;

    URL.revokeObjectURL(target.previewUrl);
    previewUrlsRef.current.delete(target.previewUrl);

    const nextDrafts = drafts.filter((d) => d.id !== draftId);
    setDrafts(nextDrafts);

    if (activeDraftId === draftId) {
      const nextUnpublished =
        nextDrafts.slice(targetIndex).find((d) => d.status === 'draft') ??
        nextDrafts.find((d) => d.status === 'draft') ??
        null;
      setActiveDraftId(nextUnpublished?.id ?? null);
    }
  };

  const handlePublishActive = async () => {
    if (!activeDraft || activeDraft.status !== 'draft' || isPublishing) return;

    const validation = addPhotoSchema.safeParse({
      title: activeDraft.title,
      description: activeDraft.description,
    });

    if (!validation.success) {
      const fieldErrors = validation.error.flatten().fieldErrors;
      updateActiveDraft({
        titleError: fieldErrors.title?.[0],
        descriptionError: fieldErrors.description?.[0],
      });
      return;
    }

    const publishingId = activeDraft.id;
    const currentIndex = drafts.findIndex((d) => d.id === publishingId);

    setDrafts((prev) =>
      prev.map((draft) =>
        draft.id === publishingId
          ? {
              ...draft,
              status: 'publishing',
              titleError: undefined,
              descriptionError: undefined,
            }
          : draft,
      ),
    );

    try {
      const { file: optimizedFile } = await enhanceGalleryImage(
        activeDraft.file,
      );
      const uploaded = mockup
        ? {
            originalFilename: optimizedFile.name,
            url: URL.createObjectURL(optimizedFile),
            title: validation.data.title,
            description: validation.data.description || undefined,
          }
        : await uploadPhoto.mutateAsync({
            file: optimizedFile,
            title: validation.data.title,
            description: validation.data.description,
          });

      addPhoto({
        groupId,
        albumId,
        creatorId: currentUser?.id,
        creatorName: currentUser?.displayName?.trim() || 'شما',
        photo: uploaded,
      });

      toast.success(`عکس «${validation.data.title}» منتشر شد.`);

      const nextDrafts = drafts.map((draft) =>
        draft.id === publishingId
          ? { ...draft, status: 'published' as const }
          : draft,
      );
      const nextPending =
        nextDrafts.slice(currentIndex + 1).find((d) => d.status === 'draft') ??
        nextDrafts.find((d) => d.status === 'draft') ??
        null;
      setDrafts(nextDrafts);
      setActiveDraftId(nextPending?.id ?? null);
    } catch (error) {
      setDrafts((prev) =>
        prev.map((draft) =>
          draft.id === publishingId ? { ...draft, status: 'draft' } : draft,
        ),
      );
      toast.error(getApiErrorMessage(error));
    }
  };

  const canPublish =
    Boolean(activeDraft) && activeDraft?.status === 'draft' && !isPublishing;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="h-[min(90dvh,540px)] max-w-4xl border border-border">
        <input
          ref={fileInputRef}
          type="file"
          accept={`${ACCEPTED_IMAGE_TYPES.join(',')},.jpg,.jpeg,.png`}
          multiple
          disabled={isPublishing}
          className="sr-only"
          onChange={(event) => {
            addFilesAsDrafts(event.target.files);
            event.target.value = '';
          }}
        />

        {/* Compact Studio Header */}
        <header className="flex items-center justify-between gap-3 border-b border-secondary-70/25 bg-secondary-10/70 px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary-70 text-white"
            >
              <ImageIcon className="size-5" />
            </span>
            <div className="flex min-w-0 flex-col">
              <div className="flex items-center gap-2">
                <DialogTitle className="truncate text-heading-mobile-4 text-secondary-80 sm:text-heading-5">
                  افزودن عکس
                </DialogTitle>
                <span className="hidden rounded-md bg-secondary-20/70 px-2 py-0.5 text-[11px] font-medium text-secondary-80 sm:inline-block">
                  <bdi>{albumTitle}</bdi>
                </span>
              </div>
              <DialogDescription className="truncate text-caption text-muted-foreground">
                {hasDrafts
                  ? `${formatNumber(publishedCount)} از ${formatNumber(drafts.length)} عکس منتشر شده`
                  : 'چند عکس انتخاب کنید و هر کدام را جداگانه منتشر کنید'}
              </DialogDescription>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon-md"
            radius="md"
            aria-label="بستن"
            disabled={isPublishing}
            onClick={() => handleClose(false)}
            className="size-9 shrink-0 rounded-xl border-border bg-card text-foreground"
          >
            <X className="size-4.5" />
          </Button>
        </header>

        {/* Fixed-Dimension Studio Body (never jumps between empty, editing, and completed states) */}
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* Drafts Rail */}
          <aside className="flex shrink-0 flex-col border-b border-border bg-muted/20 lg:w-64 lg:border-e lg:border-b-0">
            <div className="flex items-center justify-between gap-2 border-b border-border/70 px-3.5 py-2.5">
              <span className="text-caption font-bold text-foreground">
                پیش‌نویس‌ها ({formatNumber(drafts.length)})
              </span>
              <Button
                type="button"
                variant="outline"
                tone="secondary"
                size="sm"
                radius="md"
                disabled={isPublishing}
                startIcon={<Plus className="size-3.5" />}
                onClick={() => fileInputRef.current?.click()}
                className="h-7.5 px-2.5 text-caption"
              >
                افزودن
              </Button>
            </div>

            {!hasDrafts ? (
              <div className="hidden flex-1 flex-col items-center justify-center gap-2 p-5 text-center lg:flex">
                <span className="grid size-10 place-items-center rounded-xl bg-secondary-10 text-secondary-70">
                  <ImageIcon className="size-5" />
                </span>
                <p className="text-caption text-muted-foreground">
                  پس از انتخاب عکس‌ها، لیست پیش‌نویس‌ها اینجا قرار می‌گیرد.
                </p>
              </div>
            ) : (
              <ul className="flex gap-2 overflow-x-auto p-2.5 lg:flex-1 lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto">
                {drafts.map((draft) => {
                  const isActive = draft.id === activeDraftId;
                  const isDone = draft.status === 'published';
                  const isBusy = draft.status === 'publishing';

                  return (
                    <li key={draft.id} className="shrink-0">
                      <div
                        className={cn(
                          'group flex items-center gap-2 rounded-xl border p-1.5 transition-colors',
                          isActive
                            ? 'border-secondary-60 bg-secondary-10/75'
                            : isDone
                              ? 'border-border/60 bg-card/60 opacity-80'
                              : 'border-border/75 bg-card hover:border-secondary-40',
                        )}
                      >
                        <button
                          type="button"
                          disabled={isDone || isPublishing}
                          onClick={() => setActiveDraftId(draft.id)}
                          className={cn(
                            'flex min-w-0 flex-1 items-center gap-2.5 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-70',
                            !isDone && !isPublishing && 'cursor-pointer',
                          )}
                        >
                          <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                            <img
                              src={draft.previewUrl}
                              alt={draft.title || draft.file.name}
                              className="size-full object-cover"
                            />
                            {isDone && (
                              <span className="absolute inset-0 grid place-items-center bg-secondary-80/60 text-white">
                                <CheckCircle2 className="size-5" />
                              </span>
                            )}
                            {isBusy && (
                              <span className="absolute inset-0 grid place-items-center bg-neutral-80/55 text-white">
                                <Loader2 className="size-4.5 animate-spin" />
                              </span>
                            )}
                          </div>

                          <div className="hidden min-w-0 flex-1 flex-col gap-0.5 lg:flex">
                            <span className="truncate text-caption font-bold text-foreground">
                              <bdi>{draft.title || draft.file.name}</bdi>
                            </span>
                            <span
                              className={cn(
                                'text-[11px]',
                                isDone
                                  ? 'font-medium text-secondary-70'
                                  : isBusy
                                    ? 'text-secondary-60'
                                    : 'text-muted-foreground',
                              )}
                            >
                              {isDone
                                ? 'منتشر شد'
                                : isBusy
                                  ? 'در حال انتشار...'
                                  : formatFileSizeMb(draft.file.size)}
                            </span>
                          </div>
                        </button>

                        {!isDone && (
                          <button
                            type="button"
                            disabled={isPublishing}
                            aria-label={`حذف ${draft.title || draft.file.name}`}
                            onClick={() => removeDraft(draft.id)}
                            className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-danger-10 hover:text-danger-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </aside>

          {/* Main Workspace */}
          {!hasDrafts ? (
            <div className="flex min-h-0 flex-1 items-center justify-center p-5">
              <div
                onDragOver={(event) => {
                  if (isPublishing) return;
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={cn(
                  'flex size-full flex-col items-center justify-center gap-3.5 rounded-2xl border-2 border-dashed border-secondary-60/75 bg-secondary-10/55 px-6 py-8 text-center transition-colors',
                  isDragging && 'border-secondary-70 bg-secondary-20/70',
                )}
              >
                <span
                  aria-hidden="true"
                  className="grid size-13 place-items-center rounded-2xl bg-secondary-20 text-secondary-70"
                >
                  <Upload className="size-6.5" />
                </span>
                <div className="flex flex-col gap-1">
                  <p className="text-button-md font-bold text-foreground">
                    عکس‌های خود را اینجا رها کنید
                  </p>
                  <p className="text-caption text-muted-foreground">
                    می‌توانید چند عکس را همزمان انتخاب کنید — JPG یا PNG، حداکثر
                    ۱۰ مگابایت
                  </p>
                </div>
                <Button
                  type="button"
                  tone="secondary"
                  radius="md"
                  startIcon={<Plus className="size-4" />}
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-secondary-70 text-neutral-10 hover:bg-secondary-80"
                >
                  انتخاب عکس‌ها
                </Button>
              </div>
            </div>
          ) : allPublished ? (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-6 py-8 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-secondary-10 text-secondary-70">
                <CheckCircle2 className="size-8" />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="text-heading-mobile-3 text-foreground sm:text-heading-4">
                  همهٔ عکس‌ها منتشر شدند
                </h3>
                <p className="text-paragraph-sm text-muted-foreground">
                  {formatNumber(publishedCount)} عکس با موفقیت به آلبوم «
                  {albumTitle}» اضافه شد.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <Button
                  type="button"
                  tone="secondary"
                  radius="md"
                  startIcon={<Plus className="size-4" />}
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-secondary-70 text-neutral-10 hover:bg-secondary-80"
                >
                  افزودن عکس‌های بیشتر
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  tone="primary"
                  radius="md"
                  onClick={() => handleClose(false)}
                >
                  بستن
                </Button>
              </div>
            </div>
          ) : (
            activeDraft && (
              <form
                key={activeDraft.id}
                onSubmit={(event) => {
                  event.preventDefault();
                  void handlePublishActive();
                }}
                noValidate
                className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4 sm:p-5"
              >
                <div className="grid flex-1 grid-cols-1 items-center gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
                  {/* Photo Preview Card */}
                  <div className="overflow-hidden rounded-2xl border border-border/85 bg-neutral-10/60">
                    <div className="relative flex aspect-[4/3] w-full items-center justify-center bg-neutral-10/80">
                      <img
                        src={activeDraft.previewUrl}
                        alt={activeDraft.title || activeDraft.file.name}
                        className="size-full object-contain"
                      />
                      <button
                        type="button"
                        disabled={isPublishing}
                        aria-label="حذف این پیش‌نویس"
                        onClick={() => removeDraft(activeDraft.id)}
                        className="absolute end-2.5 top-2.5 grid size-8 cursor-pointer place-items-center rounded-full border border-border/70 bg-card/95 text-danger-50 shadow-xs transition-colors hover:bg-danger-10 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-3 border-t border-border/70 bg-card px-3 py-2 text-[11px] text-muted-foreground">
                      <span dir="ltr" className="min-w-0 truncate">
                        {activeDraft.file.name}
                      </span>
                      <span className="shrink-0 font-medium">
                        {formatFileSizeMb(activeDraft.file.size)}
                      </span>
                    </div>
                  </div>

                  {/* Form Fields + Single Primary Action */}
                  <div className="flex flex-col gap-4">
                    <TextField
                      label="عنوان عکس *"
                      fieldSize="lg"
                      autoComplete="off"
                      placeholder="مثلاً: غروب کنار دریاچه"
                      maxLength={MAX_PHOTO_TITLE_LENGTH}
                      disabled={isPublishing}
                      value={activeDraft.title}
                      error={activeDraft.titleError}
                      onChange={(event) =>
                        updateActiveDraft({
                          title: event.target.value,
                          titleError: undefined,
                        })
                      }
                    />

                    <TextareaField
                      label="توضیحات عکس"
                      fieldSize="lg"
                      rows={4}
                      dir="rtl"
                      placeholder="توضیح کوتاهی درباره این عکس بنویسید..."
                      maxLength={MAX_PHOTO_DESCRIPTION_LENGTH}
                      disabled={isPublishing}
                      value={activeDraft.description}
                      error={activeDraft.descriptionError}
                      className="resize-none"
                      onChange={(event) =>
                        updateActiveDraft({
                          description: event.target.value,
                          descriptionError: undefined,
                        })
                      }
                    />

                    <div className="flex items-center gap-2.5 pt-1">
                      <LoadingButton
                        type="submit"
                        tone="secondary"
                        size="lg"
                        radius="md"
                        isLoading={isPublishing}
                        loadingText="در حال انتشار..."
                        disabled={!canPublish}
                        endIcon={<Send className="size-4" />}
                        className="flex-1 bg-secondary-70 text-neutral-10 hover:bg-secondary-80"
                      >
                        {remainingDraftsCount > 1
                          ? `انتشار و بعدی (${formatNumber(remainingDraftsCount - 1)} باقی‌مانده)`
                          : 'انتشار عکس'}
                      </LoadingButton>
                    </div>
                  </div>
                </div>
              </form>
            )
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
