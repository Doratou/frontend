import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { legalDocs } from '@/features/landing/data/navigation';
import type { LegalDocKey } from '@/features/landing/data/types';

interface LegalDialogProps {
  docKey: LegalDocKey | null;
  onOpenChange: (open: boolean) => void;
}

export function LegalDialog({ docKey, onOpenChange }: LegalDialogProps) {
  const doc = docKey ? legalDocs[docKey] : null;

  return (
    <Dialog open={doc !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl">
        {doc && (
          <>
            <div className="space-y-1.5">
              <DialogTitle className="text-heading-5 text-primary-80">
                {doc.title}
              </DialogTitle>
              <DialogDescription className="text-caption text-neutral-50">
                {doc.updatedAt}
              </DialogDescription>
            </div>
            <div className="mt-2 flex flex-col gap-4">
              {doc.sections.map((section) => (
                <section key={section.heading} className="space-y-1">
                  <h3 className="text-paragraph-sm font-bold text-primary-80">
                    {section.heading}
                  </h3>
                  <p className="text-paragraph-sm leading-relaxed text-neutral-70">
                    {section.body}
                  </p>
                </section>
              ))}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
