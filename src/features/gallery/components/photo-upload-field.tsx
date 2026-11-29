import { useEffect, useRef, useState, type DragEvent } from 'react';
import { Image as ImageIcon, Trash2 } from 'lucide-react';
import { toast } from '@/components/custom/toast';
import { Button } from '@/components/ui/button';
import { formatFileSizeMb } from '@/features/gallery/format';
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_PHOTO_FILE_SIZE_BYTES,
} from '@/features/gallery/schemas';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';

interface PhotoUploadFieldProps {
  label: string;
  files: File[];
  onFilesChange: (files: File[]) => void;
  multiple?: boolean;
  disabled?: boolean;
  error?: string;
}

function FileThumbnail({ file }: { file: File }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;
    queueMicrotask(() => {
      if (cancelled) return;
      objectUrl = URL.createObjectURL(file);
      setSrc(objectUrl);
    });
    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [file]);

  return src ? (
    <img
      src={src}
      alt={file.name}
      decoding="async"
      className="size-10 shrink-0 rounded-[10px] object-cover"
    />
  ) : (
    <span
      aria-hidden="true"
      className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-secondary-10 text-secondary-70"
    >
      <ImageIcon className="size-4" />
    </span>
  );
}

export function PhotoUploadField({
  label,
  files,
  onFilesChange,
  multiple = true,
  disabled = false,
  error,
}: PhotoUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleSelected = (incoming: FileList | null) => {
    if (disabled || !incoming || incoming.length === 0) return;

    const valid: File[] = [];
    for (const file of Array.from(incoming)) {
      const isAcceptedImage =
        ACCEPTED_IMAGE_TYPES.includes(
          file.type as (typeof ACCEPTED_IMAGE_TYPES)[number],
        ) ||
        file.type === 'image/jpg' ||
        (file.type === '' && /\.(jpe?g|png)$/i.test(file.name));

      if (!isAcceptedImage) {
        toast.error(`فرمت فایل «${file.name}» مجاز نیست (فقط JPG یا PNG).`);
        continue;
      }
      if (file.size > MAX_PHOTO_FILE_SIZE_BYTES) {
        toast.error(`حجم فایل «${file.name}» بیشتر از ۱۰ مگابایت است.`);
        continue;
      }
      valid.push(file);
    }

    const first = valid[0];
    if (!first) return;
    onFilesChange(multiple ? [...files, ...valid] : [first]);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleSelected(event.dataTransfer.files);
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="text-button-sm font-bold text-foreground">{label}</span>

      <div
        onDragOver={(event) => {
          if (disabled) return;
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-secondary-60 bg-secondary-10 p-5 text-center transition-colors dark:bg-secondary-80/30',
          isDragging &&
            'border-secondary-70 bg-secondary-20/60 dark:bg-secondary-80/55',
          error && 'border-danger-40',
          disabled && 'opacity-60',
        )}
      >
        <span
          aria-hidden="true"
          className="grid size-12 place-items-center rounded-[14px] bg-secondary-20 text-secondary-70 dark:bg-secondary-70/40 dark:text-secondary-20"
        >
          <ImageIcon className="size-6" />
        </span>

        <p className="text-button-sm font-bold text-foreground">
          عکس‌ها را اینجا رها کنید
        </p>
        <p className="text-caption text-muted-foreground">
          JPG یا PNG، حداکثر ۱۰ مگابایت برای هر عکس
        </p>

        <input
          ref={inputRef}
          type="file"
          accept={`${ACCEPTED_IMAGE_TYPES.join(',')},.jpg,.jpeg,.png`}
          multiple={multiple}
          disabled={disabled}
          className="sr-only"
          onChange={(event) => {
            handleSelected(event.target.files);
            event.target.value = '';
          }}
        />

        <Button
          type="button"
          variant="outline"
          tone="secondary"
          radius="md"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          انتخاب عکس
        </Button>
      </div>

      {error && (
        <p role="alert" className="text-caption text-danger-50">
          {error}
        </p>
      )}

      {files.length > 0 && (
        <div className="flex flex-col gap-2 pt-1">
          <div className="flex items-center justify-between text-caption">
            <span className="text-muted-foreground">
              {formatNumber(files.length)} عکس انتخاب شده
            </span>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onFilesChange([])}
              className="cursor-pointer text-danger-50 hover:underline disabled:cursor-not-allowed dark:text-danger-30"
            >
              حذف همه
            </button>
          </div>

          <ul className="flex max-h-48 flex-col gap-2 overflow-y-auto">
            {files.map((file, index) => (
              <li
                key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-2 ps-2 pe-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <FileThumbnail file={file} />
                  <div className="min-w-0">
                    <p className="truncate text-start text-paragraph-sm text-foreground">
                      <bdi dir="ltr">{file.name}</bdi>
                    </p>
                    <p className="text-caption text-muted-foreground">
                      {formatFileSizeMb(file.size)}
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="icon-md"
                  radius="md"
                  disabled={disabled}
                  aria-label={`حذف ${file.name}`}
                  onClick={() =>
                    onFilesChange(files.filter((_, i) => i !== index))
                  }
                  className="shrink-0 border-danger-50 bg-danger-10 text-danger-50 hover:bg-danger-20/40"
                >
                  <Trash2 className="size-4.5" />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
