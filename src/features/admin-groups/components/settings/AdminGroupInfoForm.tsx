import { useRef, useState } from 'react';
import { Camera, CheckCircle2 } from 'lucide-react';
import { toast } from '@/components/custom/toast';
import { ErrorState } from '@/components/custom/error-state';
import { LoadingButton } from '@/components/custom/loading-button';
import { TextField } from '@/components/custom/text-field';
import { TextareaField } from '@/components/custom/textarea-field';
import { AdminGroupCover } from '../AdminGroupCover';
import { useAdminGroupInfoMutations } from '../../hooks/use-admin-group-settings';
import type { AdminGroupRecord } from '../../types';

const ADMIN_COVER_MAX_BYTES = 10 * 1024 * 1024;

export function AdminGroupInfoForm({
  group,
}: {
  group: Pick<
    AdminGroupRecord,
    'id' | 'title' | 'description' | 'coverUrl' | 'coverAttachmentId'
  >;
}) {
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(group.title);
  const [description, setDescription] = useState(group.description ?? '');
  const { update, updateCover } = useAdminGroupInfoMutations(group.id);

  const handleCoverSelect = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('لطفاً یک فایل تصویری انتخاب کنید.');
      return;
    }
    if (file.size > ADMIN_COVER_MAX_BYTES) {
      toast.error('حجم عکس باید کمتر از ۱۰ مگابایت باشد.');
      return;
    }
    updateCover.mutate(file);
  };
  return (
    <form
      aria-labelledby="admin-group-info-heading"
      className="grid min-w-0 gap-5 rounded-md border border-primary-20 bg-card p-4 sm:p-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (title.trim())
          update.mutate({
            title: title.trim(),
            description: description.trim(),
          });
      }}
    >
      <h2
        id="admin-group-info-heading"
        className="text-paragraph-md font-bold text-primary-80"
      >
        مشخصات اکیپ
      </h2>
      <div className="flex items-center gap-3 border-b border-primary-20 pb-4 sm:gap-4">
        <AdminGroupCover group={group} className="size-16 text-xl sm:size-20" />
        <div className="flex min-w-0 flex-col items-start gap-1.5">
          <LoadingButton
            type="button"
            variant="outline"
            size="md"
            isLoading={updateCover.isPending}
            loadingText="در حال بارگذاری…"
            startIcon={<Camera className="size-4" />}
            onClick={() => coverInputRef.current?.click()}
          >
            تغییر تصویر اکیپ
          </LoadingButton>
          <span className="text-caption text-neutral-60">
            حداکثر ۱۰ مگابایت (JPEG، PNG، GIF یا WebP)
          </span>
        </div>
        <input
          ref={coverInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            handleCoverSelect(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
      </div>
      {updateCover.isError && <ErrorState error={updateCover.error} />}
      <TextField
        label="نام اکیپ"
        fieldSize="lg"
        required
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <TextareaField
        label="توضیحات"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      {update.isError && <ErrorState error={update.error} />}
      <div className="flex flex-wrap items-center gap-3 border-t border-primary-20 pt-4">
        <LoadingButton
          type="submit"
          tone="secondary"
          size="lg"
          isLoading={update.isPending}
          loadingText="در حال ذخیره…"
          disabled={!title.trim()}
        >
          ذخیره تغییرات
        </LoadingButton>
        {update.isSuccess && (
          <p
            role="status"
            className="inline-flex items-center gap-1.5 text-caption text-secondary-80"
          >
            <CheckCircle2 className="size-4" aria-hidden="true" />
            اطلاعات اکیپ ذخیره شد.
          </p>
        )}
      </div>
    </form>
  );
}
