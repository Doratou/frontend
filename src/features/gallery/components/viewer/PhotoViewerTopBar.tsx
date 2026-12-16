import { Download, MoreHorizontal, RotateCw, Trash2, X } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { DARK_ICON_FOCUS_CLASS } from '../add-photo/photo-draft-types';

interface PhotoViewerTopBarProps {
  currentIndex: number;
  totalPhotos: number;
  onDownload: () => void;
  onRotate: () => void;
  onRequestDelete: () => void;
  onClose: () => void;
}

export function PhotoViewerTopBar({
  currentIndex,
  totalPhotos,
  onDownload,
  onRotate,
  onRequestDelete,
  onClose,
}: PhotoViewerTopBarProps) {
  return (
    <div className="z-20 flex shrink-0 items-center justify-between bg-neutral-80 px-4 py-3 sm:pointer-events-none sm:absolute sm:inset-x-0 sm:top-0 sm:bg-transparent sm:p-5">
      <div className="flex items-center gap-2 sm:pointer-events-auto">
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="گزینه‌های بیشتر"
            className={cn(
              'grid size-9 cursor-pointer place-items-center rounded-[10px] bg-neutral-80/60 text-white backdrop-blur-xs transition-colors hover:bg-neutral-80/85',
              DARK_ICON_FOCUS_CLASS,
            )}
          >
            <MoreHorizontal className="size-5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-52 rounded-2xl border-border p-2">
            <DropdownMenuItem onClick={onDownload}>
              <Download className="size-4.5 text-primary" />
              <span>دانلود عکس</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onRotate}>
              <RotateCw className="size-4.5 text-primary" />
              <span>چرخش عکس</span>
            </DropdownMenuItem>
            <div className="my-1 h-px bg-border" />
            <DropdownMenuItem
              onClick={onRequestDelete}
              className="text-danger-50 data-highlighted:bg-danger-10"
            >
              <Trash2 className="size-4.5" />
              <span>حذف عکس</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <span className="rounded-xl border border-white/15 bg-neutral-80/85 px-3 py-1 text-caption text-white backdrop-blur-xs">
          {formatNumber(currentIndex + 1)} از {formatNumber(totalPhotos)}
        </span>
      </div>

      <button
        type="button"
        aria-label="بستن"
        onClick={onClose}
        className={cn(
          'grid size-9 cursor-pointer place-items-center rounded-[10px] bg-neutral-80/60 text-white backdrop-blur-xs transition-colors hover:bg-neutral-80/85 sm:pointer-events-auto',
          DARK_ICON_FOCUS_CLASS,
        )}
      >
        <X className="size-5" />
      </button>
    </div>
  );
}
