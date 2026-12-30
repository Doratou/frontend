import type { DragEvent } from 'react';
import { Camera, Plus, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface PhotoUploadDropzoneProps {
  isDragging: boolean;
  disabled: boolean;
  onDraggingChange: (dragging: boolean) => void;
  onDropFiles: (files: FileList | null) => void;
  onSelectClick: () => void;
  onCameraClick?: () => void;
}

export function PhotoUploadDropzone({
  isDragging,
  disabled,
  onDraggingChange,
  onDropFiles,
  onSelectClick,
  onCameraClick,
}: PhotoUploadDropzoneProps) {
  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    onDraggingChange(false);
    onDropFiles(event.dataTransfer.files);
  };

  return (
    <div className="flex min-h-0 flex-1 items-center justify-center p-5">
      <div
        onDragOver={(event) => {
          if (disabled) return;
          event.preventDefault();
          onDraggingChange(true);
        }}
        onDragLeave={() => onDraggingChange(false)}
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
            عکس‌ها و ویدیوهای خود را اینجا رها کنید
          </p>
          <p className="text-caption text-muted-foreground">
            امکان انتخاب چند فایل همزمان — تصویر JPG / PNG / WebP (تا ۱۰
            مگابایت) یا ویدیو MP4 (تا ۵۰ مگابایت)
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button
            type="button"
            tone="secondary"
            radius="md"
            disabled={disabled}
            startIcon={<Plus className="size-4" />}
            onClick={onSelectClick}
            className="bg-secondary-70 text-neutral-10 hover:bg-secondary-80"
          >
            انتخاب فایل‌ها
          </Button>
          {onCameraClick && (
            <Button
              type="button"
              variant="outline"
              tone="secondary"
              radius="md"
              disabled={disabled}
              startIcon={<Camera className="size-4" />}
              onClick={onCameraClick}
              className="sm:hidden"
            >
              عکس با دوربین
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
