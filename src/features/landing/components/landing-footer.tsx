import doratoMark from '@/assets/auth/dorato-mark.png';
import { footerGroups } from '@/features/landing/config';
import { SectionLink } from './section-link';

export function LandingFooter() {
  return (
    <footer className="bg-primary-80 text-white">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:py-14">
        <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <img
                src={doratoMark}
                alt=""
                width="44"
                height="44"
                className="size-10 brightness-0 invert"
              />
              <span className="text-heading-3 font-extrabold">دوراتو</span>
            </div>
            <p className="mt-3 text-paragraph-sm text-primary-20">
              اکیپ بساز، دوراتو با ما بزن!
            </p>
          </div>

          <div className="flex gap-16">
            {footerGroups.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h2 className="text-paragraph-sm font-bold text-secondary-30">
                  {group.title}
                </h2>
                <ul className="mt-3 flex flex-col gap-2">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      {link.sectionId ? (
                        <SectionLink
                          sectionId={link.sectionId}
                          className="text-paragraph-sm text-primary-20 no-underline transition-colors hover:text-white motion-reduce:transition-none"
                        >
                          {link.label}
                        </SectionLink>
                      ) : (
                        <span className="text-paragraph-sm text-primary-30">
                          {link.label}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <p className="mt-10 border-t border-primary-70 pt-6 text-center text-caption text-primary-30">
          © ۱۴۰۵ دوراتو — پروژه‌ی درس مهندسی نرم‌افزار
        </p>
      </div>
    </footer>
  );
}
