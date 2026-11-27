import { useState } from 'react';
import { Eye, Sparkles } from 'lucide-react';
import { DevEnhanceCompare } from '@/features/gallery/components/dev-enhance-compare';
import { GalleryView } from '@/features/gallery/components/gallery-view';
import { Sidebar } from '@/features/sidebar/components/Sidebar';
import { cn } from '@/lib/utils';

type DevTab = 'gallery' | 'compare';

export function Component() {
  const [tab, setTab] = useState<DevTab>('gallery');

  return (
    <div
      dir="rtl"
      className="box-border flex h-dvh items-stretch bg-background p-0 md:gap-2.5 md:p-2"
    >
      <div className="h-full shrink-0">
        <Sidebar page="group" />
      </div>
      <main className="flex min-w-0 flex-1 flex-col gap-2.5">
        <div className="flex-1 overflow-auto xl:p-2.5">
          <div className="mb-3 flex items-center justify-end">
            <div
              role="tablist"
              aria-label="نمای پیش‌نمایش توسعه"
              className="inline-flex items-center gap-1 rounded-2xl border border-secondary-20 bg-secondary-10 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'gallery'}
                onClick={() => setTab('gallery')}
                className={cn(
                  'flex cursor-pointer items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-button-sm transition-colors',
                  tab === 'gallery'
                    ? 'bg-secondary-70 text-neutral-10'
                    : 'text-secondary-70 hover:bg-secondary-20/50',
                )}
              >
                <Eye className="size-3.5" />
                پیش‌نمایش گالری
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'compare'}
                onClick={() => setTab('compare')}
                className={cn(
                  'flex cursor-pointer items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-button-sm transition-colors',
                  tab === 'compare'
                    ? 'bg-secondary-70 text-neutral-10'
                    : 'text-secondary-70 hover:bg-secondary-20/50',
                )}
              >
                <Sparkles className="size-3.5" />
                مقایسه کیفیت (قبل / بعد)
              </button>
            </div>
          </div>

          {tab === 'gallery' ? (
            <GalleryView mockup basePath="/dev/gallery" />
          ) : (
            <DevEnhanceCompare />
          )}
        </div>
      </main>
    </div>
  );
}
