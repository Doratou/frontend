import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { legalDocs } from '@/features/landing/data/legal';

interface LegalPageViewProps {
  docKey: 'privacy' | 'terms';
}

export function LegalPageView({ docKey }: LegalPageViewProps) {
  const doc = legalDocs[docKey];
  const otherDoc =
    docKey === 'privacy'
      ? { label: 'شرایط استفاده از دوراتو', to: '/terms' }
      : { label: 'سیاست حفظ حریم خصوصی دوراتو', to: '/privacy' };

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-4 border-b border-primary-20 pb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-paragraph-sm font-medium text-primary-70 no-underline hover:text-primary-80"
        >
          <ArrowRight aria-hidden="true" className="size-4" />
          بازگشت به صفحه اصلی دوراتو
        </Link>
        <div className="space-y-2">
          <h1 className="text-heading-2 font-extrabold text-primary-80 sm:text-heading-1">
            {doc.title}
          </h1>
          <p className="text-caption text-neutral-50">{doc.updatedAt}</p>
        </div>
        <p className="text-paragraph-md leading-relaxed text-neutral-70">
          {doc.lead}
        </p>
      </header>

      <div className="space-y-7">
        {doc.sections.map((section) => (
          <section
            key={section.heading}
            className="border-primary-15 space-y-3 rounded-2xl border bg-primary-10/35 p-5 sm:p-6"
          >
            <h2 className="text-heading-5 font-bold text-primary-80">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph) => (
              <p
                key={paragraph}
                className="text-paragraph-sm leading-relaxed text-neutral-70 sm:text-paragraph-md"
              >
                {paragraph}
              </p>
            ))}
            {section.bullets && section.bullets.length > 0 && (
              <ul className="list-disc space-y-2 ps-5 text-paragraph-sm leading-relaxed text-neutral-70 sm:text-paragraph-md">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-primary-20 pt-6 text-paragraph-sm">
        <Link
          to={otherDoc.to}
          className="font-medium text-primary-70 no-underline hover:underline"
        >
          مطالعه {otherDoc.label}
        </Link>
        <Link
          to="/login"
          className="font-medium text-primary-70 no-underline hover:underline"
        >
          ورود به دوراتو
        </Link>
      </footer>
    </article>
  );
}
