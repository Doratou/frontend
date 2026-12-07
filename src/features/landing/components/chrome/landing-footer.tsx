import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import doratoMark from '@/assets/auth/dorato-mark.png';
import { footerGroups } from '@/features/landing/data/navigation';
import type { LegalDocKey } from '@/features/landing/data/types';
import { SectionLink } from '../shared/section-link';
import { LegalDialog } from './legal-dialog';

const linkClassName =
  'text-paragraph-sm text-primary-20 no-underline transition-colors hover:text-white motion-reduce:transition-none';

export function LandingFooter() {
  const { pathname } = useLocation();
  const isLanding = pathname === '/';
  const [legalKey, setLegalKey] = useState<LegalDocKey | null>(null);

  return (
    <footer className="bg-primary-80 text-white">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.6fr_1fr_1fr] lg:gap-x-10">
          <div className="col-span-2 lg:col-span-1">
            <Link
              to="/"
              className="inline-flex items-center gap-2 no-underline"
              aria-label="دوراتو، صفحه اصلی"
            >
              <img
                src={doratoMark}
                alt=""
                width="44"
                height="44"
                className="size-10 brightness-0 invert"
              />
              <span className="text-heading-3 font-extrabold">دوراتو</span>
            </Link>
            <p className="mt-3 text-paragraph-sm text-primary-20">
              اکیپ بساز، دوراتو با ما بزن!
            </p>
          </div>

          {footerGroups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-paragraph-sm font-bold text-secondary-30">
                {group.title}
              </h2>
              <ul className="mt-3 flex flex-col gap-2">
                {group.links.map((link) => (
                  <li key={link.label}>
                    {link.sectionId ? (
                      isLanding ? (
                        <SectionLink
                          sectionId={link.sectionId}
                          className={linkClassName}
                        >
                          {link.label}
                        </SectionLink>
                      ) : (
                        <Link
                          to={`/#${link.sectionId}`}
                          className={linkClassName}
                        >
                          {link.label}
                        </Link>
                      )
                    ) : link.href ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={linkClassName}
                      >
                        {link.label}
                      </a>
                    ) : link.legalKey ? (
                      <button
                        type="button"
                        onClick={() => setLegalKey(link.legalKey ?? null)}
                        className={`${linkClassName} cursor-pointer`}
                      >
                        {link.label}
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <p className="mt-10 border-t border-primary-70 pt-6 text-center text-caption text-primary-20">
          © ۱۴۰۵ دوراتو — مدیریت اکیپ، دنگ و برنامه‌های دوستانه
        </p>
      </div>

      <LegalDialog
        docKey={legalKey}
        onOpenChange={(open) => {
          if (!open) setLegalKey(null);
        }}
      />
    </footer>
  );
}
