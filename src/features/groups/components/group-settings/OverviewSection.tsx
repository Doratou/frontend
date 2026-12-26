import { useRef, useState } from 'react';
import { Camera, Check, ChevronLeft, Pencil, Save } from 'lucide-react';
import { LoadingButton } from '@/components/custom/loading-button';
import { TextField } from '@/components/custom/text-field';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { GROUP_BANNER_PRESETS, useGroupBanner } from '../../banner-presets';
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
    <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
      <dt className="text-caption font-semibold text-primary-80">{label}</dt>
      <dd className="text-caption text-neutral-60">{value}</dd>
    </div>
  );
}

function OverviewInfoSection({
  group,
  canEdit,
}: {
  group: GroupSettingsData;
  canEdit: boolean;
}) {
  const updateInfoMutation = useUpdateGroupInfo(group.id);
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(group.title);
  const [description, setDescription] = useState(group.description);
  const savingRef = useRef(false);

  const hasChanges =
    title.trim() !== group.title.trim() ||
    description.trim() !== group.description.trim();

  const handleCancel = () => {
    setTitle(group.title);
    setDescription(group.description);
    setIsEditing(false);
  };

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
    if (payload.title === undefined && payload.description === undefined) {
      setIsEditing(false);
      return;
    }
    savingRef.current = true;
    updateInfoMutation.mutate(payload, {
      onSuccess: () => {
        setIsEditing(false);
      },
      onSettled: () => {
        savingRef.current = false;
      },
    });
  };

  return (
    <section aria-label="اطلاعات اصلی اکیپ" className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between px-1">
        <h4 className="text-caption font-bold text-primary-80">اطلاعات اکیپ</h4>
        {canEdit && !isEditing && (
          <button
            type="button"
            onClick={() => {
              setTitle(group.title);
              setDescription(group.description);
              setIsEditing(true);
            }}
            className="inline-flex cursor-pointer items-center gap-1 text-caption font-medium text-secondary-70 hover:text-secondary-80"
          >
            <Pencil aria-hidden="true" className="size-3.5" />
            <span>ویرایش</span>
          </button>
        )}
      </div>

      {isEditing && canEdit ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave();
          }}
          className="flex flex-col gap-3 rounded-2xl border border-primary-20/70 bg-white p-3.5"
        >
          <TextField
            label="نام اکیپ"
            value={title}
            maxLength={GROUP_TITLE_MAX_LENGTH}
            disabled={updateInfoMutation.isPending}
            onChange={(e) => setTitle(e.target.value)}
            className="md:text-sm"
            required
          />
          <TextField
            label="توضیحات"
            value={description}
            maxLength={GROUP_DESCRIPTION_MAX_LENGTH}
            disabled={updateInfoMutation.isPending}
            onChange={(e) => setDescription(e.target.value)}
            className="md:text-sm"
          />

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              tone="secondary"
              size="md"
              radius="lg"
              disabled={updateInfoMutation.isPending}
              onClick={handleCancel}
              className="h-11 rounded-xl px-3.5 text-sm font-bold md:h-9 md:text-xs"
            >
              انصراف
            </Button>
            <LoadingButton
              type="submit"
              tone="secondary"
              size="md"
              radius="lg"
              disabled={!hasChanges}
              isLoading={updateInfoMutation.isPending}
              loadingText="در حال ذخیره…"
              startIcon={<Save className="size-3.5 shrink-0" />}
              className="h-11 rounded-xl px-4 text-sm font-bold md:h-9 md:text-xs"
            >
              ذخیره تغییرات
            </LoadingButton>
          </div>
        </form>
      ) : (
        <div className="divide-y divide-primary-10 overflow-hidden rounded-2xl border border-primary-20/70 bg-white">
          <div className="px-3.5 py-2.5">
            <p className="text-caption font-semibold text-primary-80">
              نام اکیپ
            </p>
            <p dir="auto" className="truncate text-caption text-neutral-60">
              {group.title}
            </p>
          </div>
          <div className="px-3.5 py-2.5">
            <p className="text-caption font-semibold text-primary-80">
              توضیحات
            </p>
            <p dir="auto" className="text-caption text-neutral-60">
              {group.description || 'بدون توضیحات'}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

function OverviewBannerSection({ groupId }: { groupId: string }) {
  const { bannerId, setBannerId } = useGroupBanner(groupId);
  const [isOpen, setIsOpen] = useState(false);
  const selectedPreset = GROUP_BANNER_PRESETS.find(
    (preset) => preset.id === bannerId,
  );

  return (
    <section aria-label="تصویر پس‌زمینه هدر" className="flex flex-col gap-1.5">
      <h4 className="px-1 text-caption font-bold text-primary-80">ظاهر اکیپ</h4>
      <div className="overflow-hidden rounded-2xl border border-primary-20/70 bg-white">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-start transition-colors hover:bg-primary-10/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-60"
        >
          <div className="min-w-0">
            <p className="text-caption font-semibold text-primary-80">
              تصویر پس‌زمینه هدر
            </p>
            <p className="truncate text-caption text-neutral-60">
              {selectedPreset?.label ?? 'انتخاب طرح پس‌زمینه'}
            </p>
          </div>

          <ChevronLeft
            aria-hidden="true"
            className={cn(
              'size-4 shrink-0 text-neutral-50 transition-transform duration-200',
              isOpen && '-rotate-90 text-secondary-70',
            )}
          />
        </button>

        {isOpen ? (
          <div className="grid grid-cols-1 gap-2.5 border-t border-primary-10 p-3.5 sm:grid-cols-2">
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
        ) : null}
      </div>
    </section>
  );
}

function OverviewMetaSection({ group }: { group: GroupSettingsData }) {
  return (
    <section aria-label="مشخصات اکیپ" className="flex flex-col gap-1.5">
      <h4 className="px-1 text-caption font-bold text-primary-80">
        مشخصات اکیپ
      </h4>
      <dl className="divide-y divide-primary-10 overflow-hidden rounded-2xl border border-primary-20/70 bg-white">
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
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="relative shrink-0">
          <GroupAvatar
            title={group.title}
            src={cover.src}
            onError={cover.onError}
            className="size-13.5 text-xl sm:size-16 sm:text-2xl"
          />
          {canEdit && (
            <>
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                disabled={updateCoverMutation.isPending}
                aria-label="تغییر عکس اکیپ"
                className="absolute -bottom-1 -left-1 grid size-6.5 cursor-pointer place-items-center rounded-full bg-secondary-70 text-white shadow-xs ring-2 ring-white transition-all hover:bg-secondary-80 active:scale-95 disabled:opacity-60 sm:size-7"
              >
                {updateCoverMutation.isPending ? (
                  <Spinner className="size-3 sm:size-3.5" />
                ) : (
                  <Camera className="size-3 sm:size-3.5" />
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
            className="line-clamp-1 font-['IRANYekan','Vazirmatn',Tahoma,sans-serif] text-base font-bold text-[#005249] sm:text-heading-5"
          >
            {group.title}
          </h3>
          <p className="mt-0.5 line-clamp-2 text-xs text-neutral-60 sm:mt-1 sm:text-caption">
            {group.description || 'بدون توضیحات'}
          </p>
        </div>
      </div>

      <OverviewInfoSection
        key={`${group.id}-${group.title}-${group.description}`}
        group={group}
        canEdit={canEdit}
      />

      <OverviewBannerSection groupId={group.id} />

      <OverviewMetaSection group={group} />
    </div>
  );
}
