import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Crown,
  Link2,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { LoadingButton } from '@/components/custom/loading-button';
import { TextField } from '@/components/custom/text-field';
import { TextareaField } from '@/components/custom/textarea-field';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { useFriendsList } from '@/features/groups/hooks/use-group-settings';
import { useBottomSheetDrag } from '@/hooks/use-bottom-sheet-drag';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { MemberAvatar } from '../MemberAvatar';
import { SelectedFriendsStrip } from '../SelectedFriendsStrip';

const createGroupSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'نام اکیپ باید حداقل ۲ کاراکتر باشد.')
    .max(150, 'نام اکیپ نباید بیشتر از ۱۵۰ کاراکتر باشد.'),
  description: z
    .string()
    .trim()
    .max(5000, 'توضیحات نباید بیشتر از ۵۰۰۰ کاراکتر باشد.'),
  invitedFriendIds: z.array(z.string()),
});

export type CreateGroupFormValues = z.infer<typeof createGroupSchema>;

export interface CreateGroupSubmitPayload extends CreateGroupFormValues {
  coverFile?: File;
}

interface CreateGroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialValues?: Partial<CreateGroupFormValues> | null;
  isCloning?: boolean;
  isPending?: boolean;
  onCreate: (payload: CreateGroupSubmitPayload) => Promise<void> | void;
}

const DEFAULT_VALUES: CreateGroupFormValues = {
  title: '',
  description: '',
  invitedFriendIds: [],
};

export function CreateGroupDialog({
  open,
  onOpenChange,
  initialValues,
  isCloning = false,
  isPending = false,
  onCreate,
}: CreateGroupDialogProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const handleOpenChange = (nextOpen: boolean) => {
    if (isPending && !nextOpen) return;
    if (!nextOpen) {
      setStep(1);
    }
    onOpenChange(nextOpen);
  };

  const { popupRef, backdropRef, headerRef, dragHandlers } = useBottomSheetDrag(
    {
      open,
      onClose: () => handleOpenChange(false),
      mediaQuery: '(max-width: 639px)',
    },
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        ref={popupRef}
        backdropRef={backdropRef}
        className="top-auto right-0 bottom-0 left-0 max-h-[92dvh] w-full max-w-none translate-x-0 translate-y-0 rounded-t-3xl rounded-b-none bg-white data-ending-style:translate-y-full data-ending-style:scale-100 data-ending-style:opacity-100 data-starting-style:translate-y-full data-starting-style:scale-100 data-starting-style:opacity-100 sm:top-1/2 sm:right-auto sm:bottom-auto sm:left-1/2 sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100%-2rem)] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:data-ending-style:-translate-y-1/2 sm:data-ending-style:scale-95 sm:data-ending-style:opacity-0 sm:data-starting-style:-translate-y-1/2 sm:data-starting-style:scale-95 sm:data-starting-style:opacity-0"
      >
        <div
          ref={headerRef}
          {...dragHandlers}
          className="cursor-grab touch-none select-none active:cursor-grabbing"
        >
          <div
            aria-hidden="true"
            className="mx-auto mt-2.5 mb-0.5 h-1.5 w-10 shrink-0 rounded-full bg-neutral-30 sm:hidden"
          />
          {/* Header */}
          <header className="flex shrink-0 flex-col gap-3 border-b border-neutral-10 bg-white px-4 py-2.5 sm:px-5 sm:py-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                {!isCloning && step === 2 ? (
                  <button
                    type="button"
                    aria-label="بازگشت به مرحله قبل"
                    disabled={isPending}
                    onClick={() => setStep(1)}
                    className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-neutral-70 transition-colors hover:bg-neutral-10 sm:size-10"
                  >
                    <ArrowRight className="size-5" />
                  </button>
                ) : (
                  <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center text-primary-70 sm:size-10"
                  >
                    <Users className="size-5" />
                  </span>
                )}
                <div className="flex min-w-0 flex-col gap-0.5">
                  <DialogTitle className="text-neutral-90 text-sm font-bold sm:text-heading-5">
                    {isCloning ? 'ساخت اکیپ مشابه' : 'ساخت اکیپ جدید'}
                  </DialogTitle>
                  <DialogDescription className="truncate text-[11px] text-neutral-60 sm:text-caption">
                    {isCloning
                      ? 'اعضای اکیپ قبلی به صورت خودکار اضافه می‌شوند'
                      : step === 1
                        ? 'اطلاعات اکیپ را وارد کنید'
                        : 'دوستانتان را برای پیوستن دعوت کنید'}
                  </DialogDescription>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                tone={null}
                size="icon-md"
                radius="md"
                aria-label="بستن"
                disabled={isPending}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => handleOpenChange(false)}
                className="relative z-10 size-10 shrink-0 touch-manipulation rounded-lg border-neutral-20 bg-white text-neutral-70 after:absolute after:-inset-2 after:content-[''] hover:bg-neutral-10"
              >
                <X className="size-5" />
              </Button>
            </div>

            {!isCloning && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-neutral-70">
                    {step === 1 ? 'مشخصات اکیپ' : 'دعوت دوستان'}
                  </span>
                  <span className="font-medium text-neutral-50 tabular-nums">
                    مرحله {formatNumber(step)} از {formatNumber(2)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <span className="h-1 rounded-full bg-primary-60 transition-colors" />
                  <span
                    className={cn(
                      'h-1 rounded-full transition-colors',
                      step === 2 ? 'bg-primary-60' : 'bg-neutral-20',
                    )}
                  />
                </div>
              </div>
            )}
          </header>
        </div>

        <CreateGroupForm
          initialValues={initialValues}
          isCloning={isCloning}
          isPending={isPending}
          step={isCloning ? 1 : step}
          onStepChange={setStep}
          onCancel={() => handleOpenChange(false)}
          onCreate={async (payload) => {
            await onCreate(payload);
            handleOpenChange(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

interface CreateGroupFormProps {
  initialValues?: Partial<CreateGroupFormValues> | null;
  isCloning: boolean;
  isPending: boolean;
  step: 1 | 2;
  onStepChange: (step: 1 | 2) => void;
  onCancel: () => void;
  onCreate: (payload: CreateGroupSubmitPayload) => Promise<void>;
}

function CreateGroupForm({
  initialValues,
  isCloning,
  isPending,
  step,
  onStepChange,
  onCancel,
  onCreate,
}: CreateGroupFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [coverFile, setCoverFile] = useState<File | undefined>(undefined);
  const [photoPreview, setPhotoPreview] = useState<string | undefined>(
    undefined,
  );
  const [friendSearch, setFriendSearch] = useState('');

  const { data: friends = [], isLoading: isFriendsLoading } =
    useFriendsList(!isCloning);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    trigger,
    formState: { errors },
  } = useForm<CreateGroupFormValues>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: {
      ...DEFAULT_VALUES,
      ...initialValues,
    },
  });

  const invitedIds = useWatch({ control, name: 'invitedFriendIds' });
  const descriptionValue = useWatch({ control, name: 'description' }) ?? '';

  const filteredFriends = useMemo(() => {
    const q = friendSearch.trim().toLowerCase();
    if (!q) return friends;
    return friends.filter((f) => f.name.toLowerCase().includes(q));
  }, [friends, friendSearch]);

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setCoverFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleFriend = (friendId: string) => {
    const next = invitedIds.includes(friendId)
      ? invitedIds.filter((id) => id !== friendId)
      : [...invitedIds, friendId];
    setValue('invitedFriendIds', next);
  };

  const submittingRef = useRef(false);

  const handleNextStep = async () => {
    const valid = await trigger(['title', 'description']);
    if (valid) {
      onStepChange(2);
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!isCloning && step === 1) {
      event.preventDefault();
      void handleNextStep();
      return;
    }
    if (isPending || submittingRef.current) {
      event.preventDefault();
      return;
    }
    void handleSubmit(async (values) => {
      submittingRef.current = true;
      try {
        await onCreate({
          ...values,
          coverFile,
        });
      } finally {
        submittingRef.current = false;
      }
    })(event);
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-5"
    >
      {step === 1 ? (
        <>
          {/* Card 1: Group Details */}
          <section className="flex shrink-0 flex-col gap-4 rounded-2xl border border-neutral-20/80 bg-white p-4">
            <h3 className="text-neutral-90 text-base font-bold md:text-sm">
              مشخصات اکیپ
            </h3>

            {/* Centered Square Photo Uploader with + badge */}
            {!isCloning && (
              <div className="flex flex-col items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="افزودن عکس اکیپ"
                    className="group relative grid size-24 cursor-pointer place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-primary-30 bg-primary-10/40 text-primary-60 transition-colors hover:border-primary-50 hover:bg-primary-10"
                  >
                    {photoPreview ? (
                      <img
                        src={photoPreview}
                        alt="پیش‌نمایش عکس اکیپ"
                        className="size-full object-cover"
                      />
                    ) : (
                      <Camera
                        className="size-7 stroke-[1.75]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-hidden="true"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-1.5 -left-1.5 grid size-7 cursor-pointer place-items-center rounded-full border-2 border-white bg-primary-60 text-white shadow-xs transition-colors hover:bg-primary-70"
                  >
                    <Plus className="size-3.5 stroke-[2.5]" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer text-xs font-medium text-primary-70 transition-colors hover:text-primary-80"
                >
                  {photoPreview ? 'تغییر عکس اکیپ' : 'افزودن عکس اکیپ'}
                </button>
              </div>
            )}

            {/* Group Name */}
            <TextField
              id="group-title-input"
              label="نام اکیپ *"
              fieldSize="lg"
              autoComplete="off"
              placeholder="مثلاً: اکیپ سفر شمال ۱۴۰۵"
              maxLength={150}
              disabled={isPending}
              error={errors.title?.message}
              {...register('title')}
            />

            {/* Description */}
            <TextareaField
              id="group-description-input"
              label="توضیحات اکیپ (اختیاری)"
              fieldSize="lg"
              rows={3}
              dir="rtl"
              maxLength={200}
              disabled={isPending}
              placeholder="درباره‌ی هدف و برنامه‌ی اکیپ بنویسید..."
              description={
                <span className="block text-left text-[13px] text-neutral-60 tabular-nums md:text-[11px] md:text-neutral-50">
                  {formatNumber(descriptionValue.length)} / {formatNumber(200)}
                </span>
              }
              error={errors.description?.message}
              className="resize-none"
              {...register('description')}
            />
          </section>

          {/* Card 3: Premium Info Notice */}
          <div className="flex shrink-0 items-start gap-3 rounded-2xl border border-accent-30/80 bg-accent-10/60 p-3.5">
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-20/70 text-accent-60"
            >
              <Crown className="size-5" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="text-neutral-90 text-button-sm font-bold">
                ارتقا به اکیپ پریمیوم
              </p>
              <p className="text-caption leading-5 text-accent-80">
                پس از ساخت اکیپ، می‌توانید در هر زمان از داخل گروه (بخش تنظیمات
                یا هدر اکیپ) آن را به نسخهٔ پریمیوم ارتقا دهید.
              </p>
            </div>
          </div>

          {/* Step 1 Footer Buttons */}
          <div className="mt-auto flex shrink-0 items-center gap-2.5 pt-1">
            {isCloning ? (
              <LoadingButton
                type="submit"
                tone="primary"
                size="lg"
                radius="lg"
                isLoading={isPending}
                loadingText="در حال ساخت..."
                startIcon={<Plus className="size-4" aria-hidden="true" />}
                className="flex-1 justify-center"
              >
                ساخت اکیپ مشابه
              </LoadingButton>
            ) : (
              <Button
                type="button"
                tone="primary"
                size="lg"
                radius="lg"
                disabled={isPending}
                onClick={() => void handleNextStep()}
                endIcon={<ArrowLeft className="size-4" aria-hidden="true" />}
                className="flex-1 justify-center"
              >
                مرحله بعد
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              tone="primary"
              size="lg"
              radius="lg"
              disabled={isPending}
              onClick={onCancel}
              className="border-neutral-30 px-6 text-neutral-70"
            >
              انصراف
            </Button>
          </div>
        </>
      ) : (
        <>
          {/* Step 2: Invite Friends */}
          <div className="flex shrink-0 flex-col gap-3 rounded-2xl border border-neutral-20/80 bg-white p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-0.5">
                <span className="text-neutral-90 text-sm font-bold">
                  دعوت دوستان (اختیاری)
                </span>
                <span className="text-[11px] text-neutral-60">
                  امکان دعوت بعد از ساخت اکیپ هم وجود دارد
                </span>
              </div>
              {invitedIds.length > 0 && (
                <span className="shrink-0 rounded-full bg-primary-10 px-2.5 py-1 text-[11px] font-semibold text-primary-70 tabular-nums">
                  {formatNumber(invitedIds.length)} نفر انتخاب شده
                </span>
              )}
            </div>

            {invitedIds.length > 0 && (
              <SelectedFriendsStrip
                friends={friends.filter((f) => invitedIds.includes(f.id))}
                onRemove={toggleFriend}
                tone="primary"
                showFullName={false}
              />
            )}

            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-neutral-50"
                aria-hidden="true"
              />
              <input
                type="text"
                value={friendSearch}
                onChange={(e) => setFriendSearch(e.target.value)}
                placeholder="جستجوی دوستان..."
                className="dorato-input-outline h-11 w-full rounded-full bg-white pr-10 pl-4 text-(length:--text-input-mobile) text-foreground placeholder:text-neutral-60 md:h-10.5 md:text-xs md:placeholder:text-neutral-50"
              />
            </div>

            {isFriendsLoading ? (
              <p className="py-4 text-center text-caption text-neutral-60">
                در حال بارگذاری لیست دوستان...
              </p>
            ) : filteredFriends.length > 0 ? (
              <div className="flex max-h-72 flex-col gap-2 overflow-y-auto">
                {filteredFriends.map((friend) => {
                  const selected = invitedIds.includes(friend.id);
                  return (
                    <button
                      key={friend.id}
                      type="button"
                      onClick={() => toggleFriend(friend.id)}
                      aria-pressed={selected}
                      className={cn(
                        'flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-right transition-colors',
                        selected
                          ? 'border-primary-40 bg-primary-10/50'
                          : 'border-neutral-20/90 bg-white hover:bg-neutral-10/60',
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <MemberAvatar
                          member={{
                            id: friend.id,
                            name: friend.name,
                            avatarAttachmentId: friend.avatarAttachmentId,
                            avatarSrc: friend.avatarSrc,
                          }}
                          className="size-9 text-xs"
                        />
                        <span className="text-neutral-90 truncate text-[13px] font-medium">
                          {friend.name}
                        </span>
                      </div>

                      <span
                        aria-hidden="true"
                        className={cn(
                          'grid size-5 shrink-0 place-items-center rounded-full border transition-colors',
                          selected
                            ? 'border-primary-60 bg-primary-60 text-white'
                            : 'border-neutral-30 bg-white',
                        )}
                      >
                        {selected && <Check className="size-3 stroke-[2.5]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="py-4 text-center text-caption text-neutral-60">
                {friendSearch.trim()
                  ? 'دوستی با این نام پیدا نشد.'
                  : 'هنوز دوستی برای دعوت وجود ندارد.'}
              </p>
            )}

            <div className="flex items-center gap-2 rounded-xl bg-primary-10/70 px-3 py-2 text-xs text-primary-70">
              <Link2 className="size-4 shrink-0" aria-hidden="true" />
              <span>برای دعوت با لینک، بعداً به تنظیمات اکیپ بروید</span>
            </div>
          </div>

          {/* Step 2 Footer Buttons */}
          <div className="mt-auto flex shrink-0 items-center gap-2.5 pt-1">
            <LoadingButton
              type="submit"
              tone="primary"
              size="lg"
              radius="lg"
              isLoading={isPending}
              loadingText="در حال ساخت..."
              startIcon={<Plus className="size-4" aria-hidden="true" />}
              className="flex-1 justify-center"
            >
              ساخت اکیپ
            </LoadingButton>
            <Button
              type="button"
              variant="outline"
              tone="primary"
              size="lg"
              radius="lg"
              disabled={isPending}
              onClick={() => onStepChange(1)}
              className="border-neutral-30 px-5 text-neutral-70"
            >
              مرحله قبل
            </Button>
          </div>
        </>
      )}
    </form>
  );
}
