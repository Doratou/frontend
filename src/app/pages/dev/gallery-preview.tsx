import { GalleryView } from '@/features/gallery/components/gallery-view';
import { Sidebar } from '@/features/sidebar/components/Sidebar';

export function Component() {
  return (
    <div
      dir="rtl"
      className="box-border flex h-dvh items-stretch bg-white p-0 md:gap-2.5 md:p-2"
    >
      <div className="h-full shrink-0">
        <Sidebar page="group" />
      </div>
      <main className="flex min-w-0 flex-1 flex-col gap-2.5">
        <div className="flex-1 overflow-auto xl:p-2.5">
          <GalleryView mockup basePath="/dev/gallery" />
        </div>
      </main>
    </div>
  );
}
