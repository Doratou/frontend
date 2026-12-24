import { useMemo, useState } from 'react';
import { Check, ChevronDown, Search, Users } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/utils/format';
import { OptionAvatar } from '@/features/lottery/components/option-avatar';
import type { LotteryMember } from '@/features/lottery/types';

interface CreateMembersPickerProps {
  members: LotteryMember[];
  // State of the members request, so the section never looks silently empty.
  status: 'pending' | 'error' | 'success';
  selectedMemberIds: ReadonlySet<string>;
  // When the option limit is reached, only already selected members stay clickable.
  isFull: boolean;
  // Every member of the group is already an option.
  allSelected: boolean;
  onToggle: (member: LotteryMember) => void;
  // Selects every member (up to the option limit), or clears all of them.
  onToggleAll: () => void;
}

export function CreateMembersPicker({
  members,
  status,
  selectedMemberIds,
  isFull,
  allSelected,
  onToggle,
  onToggleAll,
}: CreateMembersPickerProps) {
  'use memo';

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const selectedCount = selectedMemberIds.size;

  const filteredMembers = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return members;
    return members.filter((member) =>
      member.name.toLowerCase().includes(normalized),
    );
  }, [members, query]);

  return (
    <div className="flex flex-col border-b border-neutral-20/70 pb-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="text-neutral-90 text-[13px] font-bold md:text-heading-mobile-6">
            افزودن سریع از اعضای اکیپ
          </h3>
          <p className="text-[11px] leading-relaxed text-neutral-60 md:text-caption">
            اعضای انتخاب‌شده به‌عنوان گزینه به گردونه اضافه می‌شوند
          </p>
        </div>

        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className={cn(
            'inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold whitespace-nowrap transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-60',
            isOpen
              ? 'border-primary-40 bg-primary-10/60 text-primary-80'
              : 'border-primary-30 bg-white text-primary-70 hover:bg-primary-10/40',
          )}
        >
          <Users className="size-3.5 shrink-0" aria-hidden="true" />
          <span>اعضای اکیپ</span>
          {selectedCount > 0 && (
            <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary-60 px-1 text-[10px] font-bold text-white tabular-nums">
              {formatNumber(selectedCount)}
            </span>
          )}
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'size-3.5 shrink-0 transition-transform duration-200',
              isOpen && 'rotate-180',
            )}
          />
        </button>
      </div>

      <div
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none',
          isOpen
            ? 'grid-rows-[1fr] opacity-100'
            : 'pointer-events-none grid-rows-[0fr] opacity-0',
        )}
        aria-hidden={!isOpen}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="flex flex-col gap-3 pt-3">
            {status !== 'success' && (
              <p
                role={status === 'error' ? 'alert' : 'status'}
                className="text-xs text-muted-foreground"
              >
                {status === 'pending'
                  ? 'در حال دریافت اعضای اکیپ…'
                  : 'دریافت اعضای اکیپ انجام نشد. می‌توانید گزینه‌ی دلخواه اضافه کنید.'}
              </p>
            )}

            {status === 'success' && members.length === 0 && (
              <p className="text-xs text-muted-foreground">
                عضوی برای نمایش وجود ندارد.
              </p>
            )}

            {status === 'success' && members.length > 0 && (
              <>
                <div className="relative">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-neutral-50"
                  />
                  <Input
                    type="search"
                    autoComplete="off"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="جستجوی اعضا…"
                    aria-label="جستجوی اعضای اکیپ"
                    className="h-10.5 rounded-lg ps-9.5 pe-3 text-[13px] placeholder:text-neutral-50 md:text-sm"
                  />
                </div>

                {members.length > 1 && (
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={allSelected}
                    disabled={isFull && !allSelected}
                    title={
                      isFull && !allSelected
                        ? 'به حداکثر تعداد گزینه‌ها رسیده‌اید.'
                        : undefined
                    }
                    onClick={onToggleAll}
                    className="inline-flex w-fit cursor-pointer items-center gap-2 text-[13px] font-medium text-neutral-80 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'grid size-5 place-items-center rounded-[6px] border transition-colors',
                        allSelected
                          ? 'border-primary-70 bg-primary-70 text-white'
                          : 'border-neutral-30 bg-background',
                      )}
                    >
                      {allSelected && (
                        <Check className="size-3.5" strokeWidth={3} />
                      )}
                    </span>
                    <span>انتخاب همه</span>
                  </button>
                )}

                {filteredMembers.length === 0 ? (
                  <p className="py-1 text-xs text-muted-foreground">
                    عضوی با این نام پیدا نشد.
                  </p>
                ) : (
                  <ul className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                    {filteredMembers.map((member) => {
                      const selected = selectedMemberIds.has(member.id);
                      return (
                        <li key={member.id} className="min-w-0">
                          <button
                            type="button"
                            aria-pressed={selected}
                            disabled={isFull && !selected}
                            onClick={() => onToggle(member)}
                            className={cn(
                              'flex w-full cursor-pointer items-center gap-2 rounded-xl border p-1.5 pe-2.5 text-start text-xs font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:rounded-full sm:py-1.5 sm:ps-1.5 sm:pe-3',
                              selected
                                ? 'border-primary-50 bg-primary-10/70 text-primary-80'
                                : 'border-neutral-20 bg-background text-neutral-70 hover:bg-neutral-10',
                            )}
                          >
                            <OptionAvatar
                              member={member}
                              size="xs"
                              className="size-6 shrink-0 text-[11px]"
                            />
                            <span className="min-w-0 flex-1 truncate">
                              {member.name}
                            </span>
                            <span
                              aria-hidden="true"
                              className={cn(
                                'grid size-4 shrink-0 place-items-center rounded-full border transition-colors sm:hidden',
                                selected
                                  ? 'border-primary-70 bg-primary-70 text-white'
                                  : 'border-neutral-30',
                              )}
                            >
                              {selected && (
                                <Check className="size-2.5" strokeWidth={3} />
                              )}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
