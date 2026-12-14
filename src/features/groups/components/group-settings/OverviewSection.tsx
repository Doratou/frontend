import { useRef, useState } from 'react';
import {
  Camera,
  Check,
  Image as ImageIcon,
  Save,
  Smartphone,
} from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { TextField } from '@/components/custom/text-field';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import {
  GROUP_BANNER_PRESETS,
  GROUP_MOBILE_HEADER_MODES,
  useGroupBanner,
  useGroupMobileHeaderMode,
} from '../../banner-presets';
import {
  GROUP_COVER_MAX_BYTES,
  GROUP_DESCRIPTION_MAX_LENGTH,
  GROUP_STATUS_LABELS,
  GROUP_TITLE_MAX_LENGTH,
} from '../../constants';
import {
  useUpdateGroupCover,
  useUpdateGroupInfo,
} from '../../hooks/use-group-settings';
import type { GroupSettingsData } from '../../types';
import { useGroupSettingsContext } from './group-settings-context';
import { GroupAvatar } from './GroupSettingsShared';

function OverviewMetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <dt className="text-caption text-neutral-60">{label}</dt>
      <dd className="text-paragraph-sm font-bold text-primary-80">{value}</dd>
    </div>
  );
}

function OverviewInfoForm({
  group,
  canEdit,
}: {
  group: GroupSettingsData;
  canEdit: boolean;
}) {
  const updateInfoMutation = useUpdateGroupInfo(group.id);
  const [title, setTitle] = useState(group.title);
  const [description, setDescription] = useState(group.description);

  const hasChanges =
    title.trim() !== group.title.trim() ||
    description.trim() !== group.description.trim();

  const savingRef = useRef(false);

  const handleSave = () => {
    if (!canEdit || updateInfoMutation.isPending || savingRef.current) return;
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    if (!trimmedTitle) {
      toast.error('نام اکیپ نمی‌تواند خالی باشد');
      return;
    }
    const payload: { title?: string; description?: string } = {};
    if (trimmedTitle !== group.title.trim()) payload.title = trimmedTitle;
    if (trimmedDescription !== group.description.trim()) {
      payload.description = trimmedDescription;
    }
    if (payload.title === undefined && payload.description === undefined)
      return;
    savingRef.current = true;
    updateInfoMutation.mutate(payload, {
      onSettled: () => {
        savingRef.current = false;
      },
    });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSave();
      }}
      className="flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-neutral-10/50 p-4"
    >
      <TextField
        label="نام اکیپ"
        value={title}
        maxLength={GROUP_TITLE_MAX_LENGTH}
        disabled={!canEdit}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <TextField
        label="توضیحات"
        value={description}
        maxLength={GROUP_DESCRIPTION_MAX_LENGTH}
        disabled={!canEdit}
        onChange={(e) => setDescription(e.target.value)}
      />

      <div className="flex items-center justify-between pt-1">
        <Button
          type="button"
          variant="ghost"
          tone="secondary"
          size="md"
          radius="lg"
          disabled={!hasChanges}
          onClick={() => {
            setTitle(group.title);
            setDescription(group.description);
          }}
          className="px-4"
        >
          بازگردانی
        </Button>
        <LoadingButton
          type="submit"
          tone="secondary"
          size="md"
          radius="lg"
          disabled={!canEdit || !hasChanges}
          isLoading={updateInfoMutation.isPending}
          loadingText="در حال ذخیره…"
          startIcon={<Save className="size-4 shrink-0" />}
          className="px-4"
        >
          ذخیره تغییرات
        </LoadingButton>
      </div>
    </form>
  );
}

function OverviewBannerSection({ groupId }: { groupId: string }) {
  const { bannerId, setBannerId } = useGroupBanner(groupId);

  return (
    <section
      aria-label="تصویر پس‌زمینه هدر"
      className="flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-neutral-10/50 p-4"
    >
      <div className="flex items-center gap-2">
        <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
          <ImageIcon className="size-4" />
        </div>
        <div>
          <h4 className="text-button-sm font-bold text-primary-80">
            تصویر پس‌زمینه هدر
          </h4>
          <p className="text-caption text-neutral-60">
            طرح دلخواه برای پس‌زمینه‌ی بالای صفحه اکیپ را انتخاب کنید
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {GROUP_BANNER_PRESETS.map((preset) => {
          const isSelected = preset.id === bannerId;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setBannerId(preset.id)}
              className={cn(
                'group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border bg-white text-start transition-all outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-60',
                isSelected
                  ? 'border-secondary-60 shadow-xs ring-2 ring-secondary-20'
                  : 'border-neutral-20 hover:border-secondary-40',
              )}
            >
              <div className="relative h-16 w-full overflow-hidden bg-neutral-10">
                <img
                  src={preset.src}
                  alt={preset.label}
                  draggable={false}
                  className="size-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                />
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 left-1.5 flex size-5 items-center justify-center rounded-full bg-secondary-70 text-white shadow-xs"
                  >
                    <Check className="size-3" strokeWidth={2.5} />
                  </span>
                )}
              </div>
              <span
                className={cn(
                  'px-2.5 py-2 text-caption font-bold',
                  isSelected ? 'text-secondary-80' : 'text-neutral-70',
                )}
              >
                {preset.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function OverviewMobileHeaderModeSection({ groupId }: { groupId: string }) {
  const { mode, setMode } = useGroupMobileHeaderMode(groupId);

  return (
    <section
      aria-label="حالت نمایش هدر موبایل"
      className="flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-neutral-10/50 p-4"
    >
      <div className="flex items-center gap-2">
        <div className="flex size-7 items-center justify-center rounded-lg bg-secondary-10 text-secondary-70">
          <Smartphone className="size-4" />
        </div>
        <div>
          <h4 className="text-button-sm font-bold text-primary-80">
            حالت نمایش هدر در موبایل
          </h4>
          <p className="text-caption text-neutral-60">
            سبک نمایش بخش بالایی صفحه اکیپ در گوشی را انتخاب کنید
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {GROUP_MOBILE_HEADER_MODES.map((option) => {
          const isSelected = option.id === mode;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setMode(option.id)}
              className={cn(
                'group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border bg-white text-start transition-all outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-60',
                isSelected
                  ? 'border-secondary-60 shadow-xs ring-2 ring-secondary-20'
                  : 'border-neutral-20 hover:border-secondary-40',
              )}
            >
              {/* Mini visual wireframe preview */}
              <div className="relative h-20 w-full overflow-hidden bg-neutral-10/80">
                {option.id === 'centered' ? (
                  <div className="flex size-full flex-col items-center">
                    <div className="h-10 w-full bg-linear-to-b from-secondary-20/90 to-white" />
                    <div className="-mt-6 flex flex-col items-center gap-1">
                      <div className="size-7 rounded-lg border-2 border-white bg-secondary-60/80 shadow-xs" />
                      <div className="h-1.5 w-14 rounded-full bg-secondary-70/70" />
                      <div className="h-1 w-10 rounded-full bg-neutral-40/60" />
                    </div>
                  </div>
                ) : (
                  <div className="flex size-full flex-col">
                    <div className="h-10 w-full bg-secondary-20/90" />
                    <div className="mx-3 -mt-3.5 flex flex-1 flex-col gap-1.5 rounded-t-xl border border-neutral-20/80 bg-white p-2 shadow-xs">
                      <div className="flex items-center gap-1.5">
                        <div className="size-5 shrink-0 rounded-full border border-secondary-50 bg-secondary-60/80" />
                        <div className="flex flex-1 flex-col gap-1">
                          <div className="h-1.5 w-12 rounded-full bg-secondary-70/70" />
                          <div className="h-1 w-9 rounded-full bg-neutral-40/60" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 left-1.5 flex size-5 items-center justify-center rounded-full bg-secondary-70 text-white shadow-xs"
                  >
                    <Check className="size-3" strokeWidth={2.5} />
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-0.5 px-2.5 py-2">
                <span
                  className={cn(
                    'text-caption font-bold',
                    isSelected ? 'text-secondary-80' : 'text-neutral-70',
                  )}
                >
                  {option.label}
                </span>
                <span className="text-[11px] text-neutral-50">
                  {option.description}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function OverviewSection() {
  const { group, isOwner, cover } = useGroupSettingsContext();
  const updateCoverMutation = useUpdateGroupCover(group.id);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const canEdit = isOwner && group.status !== 'CLOSED';

  const handlePhotoSelect = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('لطفاً یک فایل تصویری انتخاب کنید');
      return;
    }
    if (file.size > GROUP_COVER_MAX_BYTES) {
      toast.error('حجم عکس باید کمتر از ۵ مگابایت باشد');
      return;
    }
    updateCoverMutation.mutate(file);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <div className="relative shrink-0">
          <GroupAvatar
            title={group.title}
            src={cover.src}
            onError={cover.onError}
            className="size-16 text-2xl"
          />
          {canEdit && (
            <>
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                disabled={updateCoverMutation.isPending}
                aria-label="تغییر عکس اکیپ"
                className="absolute -bottom-1 -left-1 grid size-7 cursor-pointer place-items-center rounded-full bg-secondary-70 text-white shadow-xs ring-2 ring-white transition-all hover:bg-secondary-80 active:scale-95 disabled:opacity-60"
              >
                {updateCoverMutation.isPending ? (
                  <Spinner className="size-3.5" />
                ) : (
                  <Camera className="size-3.5" />
                )}
              </button>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  handlePhotoSelect(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </>
          )}
        </div>
        <div className="min-w-0">
          <h3
            dir="auto"
            className="line-clamp-1 font-['IRANYekan','Vazirmatn',Tahoma,sans-serif] text-heading-5 font-bold text-[#005249]"
          >
            {group.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-caption text-neutral-60">
            {group.description || 'بدون توضیحات'}
          </p>
        </div>
      </div>

      {isOwner && (
        <OverviewInfoForm
          key={`${group.id}-${group.title}-${group.description}`}
          group={group}
          canEdit={canEdit}
        />
      )}

      <OverviewBannerSection groupId={group.id} />

      <OverviewMobileHeaderModeSection groupId={group.id} />

      <dl className="flex flex-col divide-y divide-neutral-20 rounded-2xl border border-neutral-20 bg-white">
        <OverviewMetaRow
          label="وضعیت"
          value={GROUP_STATUS_LABELS[group.status]}
        />
        <OverviewMetaRow
          label="نوع اکیپ"
          value={group.plan === 'PREMIUM' ? 'گروه پریمیوم' : 'گروه عادی'}
        />
        <OverviewMetaRow label="ساخته شده توسط" value={group.creator.name} />
        <OverviewMetaRow label="تاریخ ساخت" value={group.createdDateLabel} />
        <OverviewMetaRow
          label="تعداد اعضا"
          value={`${formatNumber(group.memberCount)} نفر`}
        />
      </dl>
    </div>
  );
}
