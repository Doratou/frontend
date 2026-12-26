import { useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  CreditCard,
  Globe,
  Lock,
  Mail,
  Pencil,
  Phone,
  Plus,
  User,
  Users,
} from 'lucide-react';
import { TextField } from '@/components/custom/text-field';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import {
  CARD_VISIBILITY_OPTIONS,
  cardNumberSchema,
  displayNameSchema,
  formatCardNumber,
  formatIranPhone,
  normalizeCardNumber,
} from '../schemas';
import type { CardVisibility, ContactDialogField } from '../types';

export interface ProfilePersonalInfoCardProps {
  layout: 'mobile' | 'desktop';
  displayName: string;
  email?: string | null;
  phone?: string | null;
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  cardNumber: string | null;
  cardVisibility: CardVisibility;
  passwordLastChangedLabel: string;
  isSavingName?: boolean;
  isSavingCard?: boolean;
  nameInputRef?: React.RefObject<HTMLInputElement | null>;
  cardInputRef?: React.RefObject<HTMLInputElement | null>;
  isEditingName?: boolean;
  isEditingCard?: boolean;
  onEditingNameChange?: (editing: boolean) => void;
  onEditingCardChange?: (editing: boolean) => void;
  onSaveDisplayName: (nextName: string) => Promise<boolean>;
  onSaveCardSettings: (next: {
    cardNumber: string | null;
    cardVisibility: CardVisibility;
  }) => Promise<boolean>;
  onOpenContactDialog: (field: ContactDialogField) => void;
  onOpenPasswordDialog: () => void;
  mobileExpanded?: boolean;
  onToggleMobileExpanded?: () => void;
}

function ContactTextField({
  label,
  type,
  createLabel,
  emptyStatusLabel,
  unverifiedLabel,
  displayValue,
  isVerified,
  icon,
  tabularNums = false,
  onOpen,
}: {
  label: string;
  type: 'email' | 'tel';
  createLabel: string;
  emptyStatusLabel: string;
  unverifiedLabel: string;
  displayValue: string | null;
  isVerified: boolean;
  icon: React.ReactNode;
  tabularNums?: boolean;
  onOpen: () => void;
}) {
  const hasValue = Boolean(displayValue);
  const verified = hasValue && isVerified;

  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <TextField
          label={label}
          type={hasValue ? type : 'text'}
          dir={hasValue ? 'ltr' : 'rtl'}
          readOnly
          iconCircle={false}
          value={displayValue ?? ''}
          placeholder={!hasValue ? emptyStatusLabel : undefined}
          description={hasValue && !verified ? unverifiedLabel : undefined}
          status={verified ? 'success' : 'default'}
          startAdornment={icon}
          onClick={!hasValue ? onOpen : undefined}
          className={
            !hasValue
              ? 'cursor-pointer caret-transparent select-none placeholder:text-neutral-50'
              : tabularNums
                ? 'tabular-nums'
                : undefined
          }
        />
      </div>
      <div className="mt-[0.45rem] flex h-11 shrink-0 items-center md:h-10">
        {hasValue ? (
          <Button
            type="button"
            variant="outline"
            tone={verified ? 'secondary' : 'primary'}
            size="icon-md"
            radius="full"
            onClick={onOpen}
            aria-label={`تغییر ${label}`}
            className={cn(
              'size-8 shrink-0 shadow-2xs',
              verified
                ? 'border-secondary-30/80 bg-white/95 text-secondary-70 hover:border-secondary-50 hover:bg-secondary-10/60 active:border-secondary-50 active:bg-secondary-20/60'
                : 'border-primary-20 bg-primary-10/80 text-primary-70 hover:border-primary-30 hover:bg-primary-20/60',
            )}
          >
            <Pencil aria-hidden="true" className="size-3.5" />
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="md"
            radius="sm"
            onClick={onOpen}
            startIcon={<Plus className="size-3" />}
            className="h-7.5 shrink-0 gap-1 rounded-lg border-primary-30/80 bg-primary-10/70 px-2 text-[11px] font-semibold whitespace-nowrap text-primary-70 shadow-2xs transition-colors hover:border-primary-40 hover:bg-primary-10 active:bg-primary-20/60"
          >
            {createLabel}
          </Button>
        )}
      </div>
    </div>
  );
}

export function ProfilePersonalInfoCard({
  layout,
  displayName,
  email,
  phone,
  isPhoneVerified,
  isEmailVerified,
  cardNumber,
  cardVisibility,
  passwordLastChangedLabel,
  isSavingName = false,
  isSavingCard = false,
  nameInputRef,
  cardInputRef,
  isEditingName: controlledEditingName,
  isEditingCard: controlledEditingCard,
  onEditingNameChange,
  onEditingCardChange,
  onSaveDisplayName,
  onSaveCardSettings,
  onOpenContactDialog,
  onOpenPasswordDialog,
  mobileExpanded = false,
  onToggleMobileExpanded,
}: ProfilePersonalInfoCardProps) {
  const internalNameRef = useRef<HTMLInputElement>(null);
  const internalCardRef = useRef<HTMLInputElement>(null);
  const inputRef = nameInputRef ?? internalNameRef;
  const effectiveCardInputRef = cardInputRef ?? internalCardRef;
  const skipBlurRef = useRef(false);
  const skipCardBlurRef = useRef(false);
  const isCommittingRef = useRef(false);
  const isCommittingCardRef = useRef(false);

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [uncontrolledEditingName, setUncontrolledEditingName] = useState(false);

  const [cardDraft, setCardDraft] = useState<string | null>(null);
  const [cardError, setCardError] = useState<string | null>(null);
  const [uncontrolledEditingCard, setUncontrolledEditingCard] = useState(false);

  const isEditingName = controlledEditingName ?? uncontrolledEditingName;
  const setIsEditingName = (next: boolean) => {
    if (controlledEditingName === undefined) {
      setUncontrolledEditingName(next);
    }
    onEditingNameChange?.(next);
  };

  const isEditingCard = controlledEditingCard ?? uncontrolledEditingCard;
  const setIsEditingCard = (next: boolean) => {
    if (controlledEditingCard === undefined) {
      setUncontrolledEditingCard(next);
    }
    onEditingCardChange?.(next);
  };

  const currentCardValue =
    cardDraft !== null
      ? cardDraft
      : cardNumber
        ? formatCardNumber(cardNumber)
        : '';
  const isCardDirty =
    cardDraft !== null && normalizeCardNumber(cardDraft) !== (cardNumber ?? '');

  const commitCardNumber = async () => {
    if (isSavingCard || isCommittingCardRef.current) return;
    const rawValue = cardDraft ?? cardNumber ?? '';
    const parsed = cardNumberSchema.safeParse(rawValue);
    if (!parsed.success) {
      setCardError(
        parsed.error.issues[0]?.message ?? 'شماره کارت واردشده معتبر نیست.',
      );
      return;
    }
    setCardError(null);
    const nextCardNumber = parsed.data || null;
    if (nextCardNumber === (cardNumber ?? null)) {
      setCardDraft(null);
      setIsEditingCard(false);
      return;
    }
    isCommittingCardRef.current = true;
    try {
      const saved = await onSaveCardSettings({
        cardNumber: nextCardNumber,
        cardVisibility,
      });
      if (saved) {
        setCardDraft(null);
        setIsEditingCard(false);
      }
    } finally {
      isCommittingCardRef.current = false;
    }
  };

  const handleVisibilityChange = (nextVisibility: CardVisibility) => {
    if (isSavingCard || nextVisibility === cardVisibility) return;
    void onSaveCardSettings({
      cardNumber,
      cardVisibility: nextVisibility,
    });
  };

  const currentNameValue = nameDraft ?? displayName;
  const isNameDirty =
    nameDraft !== null && nameDraft.trim() !== displayName.trim();

  const commitDisplayName = async () => {
    if (isSavingName || isCommittingRef.current) return;
    const parsed = displayNameSchema.safeParse(currentNameValue);
    if (!parsed.success) {
      setNameError(parsed.error.issues[0]?.message ?? 'نام معتبر نیست.');
      return;
    }
    setNameError(null);
    if (parsed.data === displayName) {
      setNameDraft(null);
      setIsEditingName(false);
      return;
    }
    isCommittingRef.current = true;
    try {
      const saved = await onSaveDisplayName(parsed.data);
      if (saved) {
        setNameDraft(null);
        setIsEditingName(false);
      }
    } finally {
      isCommittingRef.current = false;
    }
  };

  return (
    <section
      aria-label="اطلاعات شخصی"
      className="flex h-full flex-col gap-4 rounded-[20px] border border-primary-20/80 bg-white p-[17px] shadow-[0_4px_18px_rgba(58,53,135,0.05)] transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(58,53,135,0.08)] sm:p-5 md:border-white"
    >
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-heading-6 text-primary-80 md:text-heading-5">
            اطلاعات شخصی
          </h2>
          <p className="text-caption text-neutral-70">
            اطلاعات حساب خود را مشاهده و ویرایش کنید
          </p>
        </div>

        {onToggleMobileExpanded && (
          <Button
            type="button"
            variant="outline"
            size="icon-md"
            radius="full"
            aria-expanded={mobileExpanded}
            aria-label={
              mobileExpanded ? 'بستن اطلاعات شخصی' : 'نمایش اطلاعات شخصی'
            }
            onClick={onToggleMobileExpanded}
            className="size-8.5 shrink-0 border-primary-20 bg-primary-10/70 text-primary-70 after:absolute after:inset-0 hover:bg-primary-10 md:hidden md:after:hidden"
          >
            <ChevronDown
              aria-hidden="true"
              className={cn(
                'size-4 transition-transform duration-200 motion-reduce:transition-none',
                mobileExpanded && 'rotate-180',
              )}
            />
          </Button>
        )}
      </div>

      {/* Mobile Compact Grouped View (< md) */}
      <div
        className={cn(
          'flex-col gap-4',
          layout === 'mobile' && (mobileExpanded || !onToggleMobileExpanded)
            ? 'flex'
            : 'hidden',
        )}
      >
        {/* Group 1: Identity */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-caption font-bold text-primary-80">
              اطلاعات فردی
            </h3>
            {!isEditingName && (
              <button
                type="button"
                onClick={() => {
                  setIsEditingName(true);
                  requestAnimationFrame(() => inputRef.current?.focus());
                }}
                className="inline-flex cursor-pointer items-center gap-1 text-caption font-medium text-primary-70 hover:text-primary-80"
              >
                <Pencil aria-hidden="true" className="size-3.5" />
                <span>ویرایش</span>
              </button>
            )}
          </div>
          <div className="overflow-hidden rounded-2xl border border-primary-20/70 bg-white">
            {isEditingName ? (
              <div className="flex flex-col gap-1.5 px-3.5 py-2.5">
                <label
                  htmlFor="profile-display-name-mobile"
                  className="text-caption font-semibold text-primary-80"
                >
                  نام و نام خانوادگی
                </label>
                <div className="flex items-center gap-2">
                  <input
                    ref={layout === 'mobile' ? inputRef : undefined}
                    id="profile-display-name-mobile"
                    type="text"
                    dir="auto"
                    disabled={isSavingName}
                    value={currentNameValue}
                    onChange={(event) => {
                      setNameDraft(event.target.value);
                      if (nameError) setNameError(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        void commitDisplayName();
                      } else if (event.key === 'Escape') {
                        setNameDraft(null);
                        setNameError(null);
                        setIsEditingName(false);
                      }
                    }}
                    className={cn(
                      'h-11 min-w-0 flex-1 rounded-xl border bg-primary-10/25 px-3 text-(length:--text-input-mobile) font-medium text-primary-80 transition-colors focus:bg-white focus:outline-none disabled:opacity-60',
                      nameError
                        ? 'border-danger-50 focus:border-danger-60'
                        : 'border-primary-30 focus:border-primary-60',
                    )}
                  />
                  <Button
                    type="button"
                    size="icon-md"
                    radius="full"
                    disabled={isSavingName}
                    onClick={() => void commitDisplayName()}
                    aria-label="ذخیره نام و نام خانوادگی"
                    className="size-11 shrink-0"
                  >
                    {isSavingName ? (
                      <Spinner className="size-3.5" />
                    ) : (
                      <Check aria-hidden="true" className="size-3.5" />
                    )}
                  </Button>
                </div>
                {nameError ? (
                  <p className="text-[11px] text-danger-60">{nameError}</p>
                ) : null}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="text-caption font-semibold text-primary-80">
                    نام و نام خانوادگی
                  </p>
                  <p
                    dir="auto"
                    className="truncate text-caption text-neutral-60"
                  >
                    {displayName}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Group 2: Contact Info */}
        <div className="flex flex-col gap-1.5">
          <h3 className="px-1 text-caption font-bold text-primary-80">
            اطلاعات تماس
          </h3>
          <div className="divide-y divide-primary-10 overflow-hidden rounded-2xl border border-primary-20/70 bg-white">
            <button
              type="button"
              onClick={() => onOpenContactDialog('phone')}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-start transition-colors hover:bg-primary-10/30"
            >
              <div className="min-w-0">
                <p className="text-caption font-semibold text-primary-80">
                  شماره موبایل
                </p>
                <p
                  dir={phone?.trim() ? 'ltr' : 'rtl'}
                  className="truncate text-caption text-neutral-60 tabular-nums"
                >
                  {phone?.trim() ? formatIranPhone(phone) : '--'}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {phone?.trim() && isPhoneVerified && (
                  <span className="text-success-70 rounded-full bg-success-10 px-2 py-0.5 text-[11px] font-medium">
                    تایید شده
                  </span>
                )}
                <ChevronLeft
                  aria-hidden="true"
                  className="size-4 text-neutral-50"
                />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenContactDialog('email')}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-start transition-colors hover:bg-primary-10/30"
            >
              <div className="min-w-0">
                <p className="text-caption font-semibold text-primary-80">
                  ایمیل
                </p>
                <p
                  dir={email?.trim() ? 'ltr' : 'rtl'}
                  className="truncate text-caption text-neutral-60"
                >
                  {email?.trim() || '--'}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {(Boolean(email?.trim()) || isEmailVerified) && (
                  <span className="text-success-70 rounded-full bg-success-10 px-2 py-0.5 text-[11px] font-medium">
                    تایید شده
                  </span>
                )}
                <ChevronLeft
                  aria-hidden="true"
                  className="size-4 text-neutral-50"
                />
              </div>
            </button>
          </div>
        </div>

        {/* Group 3: Bank Card & Security */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-caption font-bold text-primary-80">
              کارت بانکی و امنیت
            </h3>
            {!isEditingCard && (
              <button
                type="button"
                onClick={() => {
                  setCardDraft(cardNumber ?? '');
                  setIsEditingCard(true);
                  requestAnimationFrame(() =>
                    effectiveCardInputRef.current?.focus(),
                  );
                }}
                className="inline-flex cursor-pointer items-center gap-1 text-caption font-medium text-primary-70 hover:text-primary-80"
              >
                <Pencil aria-hidden="true" className="size-3.5" />
                <span>ویرایش کارت</span>
              </button>
            )}
          </div>
          <div className="divide-y divide-primary-10 overflow-hidden rounded-2xl border border-primary-20/70 bg-white">
            {isEditingCard ? (
              <div className="flex flex-col gap-1.5 px-3.5 py-2.5">
                <label
                  htmlFor="profile-card-number-mobile"
                  className="text-caption font-semibold text-primary-80"
                >
                  شماره کارت بانکی
                </label>
                <div className="flex items-center gap-2">
                  <input
                    ref={
                      layout === 'mobile' ? effectiveCardInputRef : undefined
                    }
                    id="profile-card-number-mobile"
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    disabled={isSavingCard}
                    maxLength={19}
                    value={currentCardValue}
                    placeholder="6037 9975 1234 5670"
                    onChange={(event) => {
                      setCardDraft(event.target.value);
                      if (cardError) setCardError(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        void commitCardNumber();
                      } else if (event.key === 'Escape') {
                        setCardDraft(null);
                        setCardError(null);
                        setIsEditingCard(false);
                      }
                    }}
                    className={cn(
                      'h-11 min-w-0 flex-1 rounded-xl border bg-primary-10/25 px-3 text-(length:--text-input-mobile) font-medium text-primary-80 tabular-nums transition-colors focus:bg-white focus:outline-none disabled:opacity-60',
                      cardError
                        ? 'border-danger-50 focus:border-danger-60'
                        : 'border-primary-30 focus:border-primary-60',
                    )}
                  />
                  <Button
                    type="button"
                    size="icon-md"
                    radius="full"
                    disabled={isSavingCard}
                    onClick={() => void commitCardNumber()}
                    aria-label="ذخیره شماره کارت بانکی"
                    className="size-11 shrink-0"
                  >
                    {isSavingCard ? (
                      <Spinner className="size-3.5" />
                    ) : (
                      <Check aria-hidden="true" className="size-3.5" />
                    )}
                  </Button>
                </div>
                {cardError ? (
                  <p className="text-[11px] text-danger-60">{cardError}</p>
                ) : null}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="text-caption font-semibold text-primary-80">
                    شماره کارت بانکی
                  </p>
                  <p
                    dir={cardNumber ? 'ltr' : 'rtl'}
                    className="truncate text-caption text-neutral-60 tabular-nums"
                  >
                    {cardNumber ? formatCardNumber(cardNumber) : '--'}
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 px-3.5 py-2.5">
              <span className="text-caption font-semibold text-primary-80">
                نمایش شماره کارت برای دیگران
              </span>
              <div
                role="radiogroup"
                aria-label="وضعیت نمایش شماره کارت"
                className="grid grid-cols-3 gap-1.5"
              >
                {CARD_VISIBILITY_OPTIONS.map((option) => {
                  const selected = cardVisibility === option.value;
                  const OptionIcon =
                    option.value === 'FULL_PRIVATE'
                      ? Lock
                      : option.value === 'PRIVATE'
                        ? Users
                        : Globe;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={isSavingCard}
                      onClick={() => handleVisibilityChange(option.value)}
                      className={cn(
                        'flex cursor-pointer touch-manipulation items-center justify-center gap-1 rounded-[10px] border px-1.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60',
                        selected
                          ? 'border-primary-40 bg-primary-10/85 font-semibold text-primary-80'
                          : 'border-neutral-20 bg-white text-neutral-70 hover:border-primary-20 hover:bg-primary-10/40',
                      )}
                    >
                      <OptionIcon
                        aria-hidden="true"
                        className="size-3 shrink-0"
                      />
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenPasswordDialog}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-start transition-colors hover:bg-primary-10/30"
            >
              <div className="min-w-0">
                <p className="text-caption font-semibold text-primary-80">
                  رمز عبور
                </p>
                <p className="truncate text-caption text-neutral-60">
                  {passwordLastChangedLabel}
                </p>
              </div>
              <ChevronLeft
                aria-hidden="true"
                className="size-4 shrink-0 text-neutral-50"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Form View (>= md) */}
      <div className={layout === 'desktop' ? 'flex flex-col gap-4' : 'hidden'}>
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <TextField
              ref={layout === 'desktop' ? inputRef : undefined}
              id="profile-display-name"
              label="نام و نام خانوادگی"
              dir="auto"
              iconCircle={false}
              disabled={!isEditingName || isSavingName}
              value={currentNameValue}
              error={nameError ?? undefined}
              startAdornment={<User className="size-4" />}
              onChange={(event) => {
                setNameDraft(event.target.value);
                if (nameError) setNameError(null);
              }}
              onBlur={() => {
                if (
                  skipBlurRef.current ||
                  isSavingName ||
                  isCommittingRef.current
                ) {
                  skipBlurRef.current = false;
                  return;
                }
                if (isNameDirty) {
                  void commitDisplayName();
                } else {
                  setNameDraft(null);
                  setNameError(null);
                  setIsEditingName(false);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  skipBlurRef.current = true;
                  event.currentTarget.blur();
                  void commitDisplayName();
                } else if (event.key === 'Escape') {
                  skipBlurRef.current = true;
                  setNameDraft(null);
                  setNameError(null);
                  setIsEditingName(false);
                  event.currentTarget.blur();
                }
              }}
            />
          </div>
          <div className="mt-[0.45rem] flex h-11 shrink-0 items-center md:h-10">
            {isSavingName ? (
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center text-primary-60"
              >
                <Spinner className="size-3.5" />
              </span>
            ) : isEditingName ? (
              <Button
                type="button"
                size="icon-md"
                radius="full"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => void commitDisplayName()}
                aria-label="ذخیره نام و نام خانوادگی"
                className="size-8 shrink-0"
              >
                <Check aria-hidden="true" className="size-3.5" />
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="icon-md"
                radius="full"
                onClick={() => {
                  setIsEditingName(true);
                  requestAnimationFrame(() => inputRef.current?.focus());
                }}
                aria-label="ویرایش نام و نام خانوادگی"
                className="size-8 shrink-0 border-primary-20 bg-primary-10/80 text-primary-70 shadow-2xs hover:border-primary-30 hover:bg-primary-20/60"
              >
                <Pencil aria-hidden="true" className="size-3.5" />
              </Button>
            )}
          </div>
        </div>

        <div className="h-px w-full bg-primary-10" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ContactTextField
            label="ایمیل"
            type="email"
            createLabel="ثبت ایمیل"
            emptyStatusLabel="ایمیلی ثبت نشده است"
            unverifiedLabel="ایمیل ثبت شده است."
            displayValue={email?.trim() || null}
            isVerified={Boolean(email?.trim()) || isEmailVerified}
            icon={<Mail className="size-4" />}
            onOpen={() => onOpenContactDialog('email')}
          />
          <ContactTextField
            label="شماره تلفن"
            type="tel"
            createLabel="ثبت شماره"
            emptyStatusLabel="شماره‌ای ثبت نشده است"
            unverifiedLabel="در انتظار تأیید"
            displayValue={phone?.trim() ? formatIranPhone(phone) : null}
            isVerified={isPhoneVerified}
            icon={<Phone className="size-4" />}
            tabularNums
            onOpen={() => onOpenContactDialog('phone')}
          />
        </div>

        <div className="h-px w-full bg-primary-10" />

        {/* Bank Card Number & Visibility */}
        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <TextField
                ref={layout === 'desktop' ? effectiveCardInputRef : undefined}
                id="profile-card-number"
                label="شماره کارت بانکی"
                type="text"
                inputMode="numeric"
                dir={isEditingCard || Boolean(cardNumber) ? 'ltr' : 'rtl'}
                iconCircle={false}
                disabled={!isEditingCard || isSavingCard}
                maxLength={19}
                value={currentCardValue}
                placeholder={
                  isEditingCard
                    ? '6037 9975 1234 5670'
                    : 'شماره کارتی ثبت نشده است'
                }
                description={
                  isEditingCard
                    ? 'شماره کارت ۱۶ رقمی (برای حذف، فیلد را خالی بگذارید)'
                    : undefined
                }
                error={cardError ?? undefined}
                startAdornment={<CreditCard className="size-4" />}
                className={
                  isEditingCard || Boolean(cardNumber)
                    ? 'tabular-nums'
                    : 'placeholder:text-neutral-50'
                }
                onChange={(event) => {
                  setCardDraft(event.target.value);
                  if (cardError) setCardError(null);
                }}
                onBlur={() => {
                  if (
                    skipCardBlurRef.current ||
                    isSavingCard ||
                    isCommittingCardRef.current
                  ) {
                    skipCardBlurRef.current = false;
                    return;
                  }
                  if (isCardDirty) {
                    void commitCardNumber();
                  } else {
                    setCardDraft(null);
                    setCardError(null);
                    setIsEditingCard(false);
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    skipCardBlurRef.current = true;
                    event.currentTarget.blur();
                    void commitCardNumber();
                  } else if (event.key === 'Escape') {
                    skipCardBlurRef.current = true;
                    setCardDraft(null);
                    setCardError(null);
                    setIsEditingCard(false);
                    event.currentTarget.blur();
                  }
                }}
              />
            </div>
            <div className="mt-[0.45rem] flex h-11 shrink-0 items-center md:h-10">
              {isSavingCard ? (
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center text-primary-60"
                >
                  <Spinner className="size-3.5" />
                </span>
              ) : isEditingCard ? (
                <Button
                  type="button"
                  size="icon-md"
                  radius="full"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => void commitCardNumber()}
                  aria-label="ذخیره شماره کارت بانکی"
                  className="size-8 shrink-0"
                >
                  <Check aria-hidden="true" className="size-3.5" />
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="icon-md"
                  radius="full"
                  onClick={() => {
                    setCardDraft(cardNumber ?? '');
                    setIsEditingCard(true);
                    requestAnimationFrame(() =>
                      effectiveCardInputRef.current?.focus(),
                    );
                  }}
                  aria-label="ویرایش شماره کارت بانکی"
                  className="size-8 shrink-0 border-primary-20 bg-primary-10/80 text-primary-70 shadow-2xs hover:border-primary-30 hover:bg-primary-20/60"
                >
                  <Pencil aria-hidden="true" className="size-3.5" />
                </Button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-caption font-medium text-neutral-70">
              نمایش شماره کارت برای دیگران
            </span>
            <div
              role="radiogroup"
              aria-label="وضعیت نمایش شماره کارت"
              className="grid grid-cols-3 gap-2"
            >
              {CARD_VISIBILITY_OPTIONS.map((option) => {
                const selected = cardVisibility === option.value;
                const OptionIcon =
                  option.value === 'FULL_PRIVATE'
                    ? Lock
                    : option.value === 'PRIVATE'
                      ? Users
                      : Globe;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={isSavingCard}
                    onClick={() => handleVisibilityChange(option.value)}
                    className={cn(
                      'flex cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-[10px] border px-2 py-2 text-caption font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60',
                      selected
                        ? 'border-primary-40 bg-primary-10/85 font-semibold text-primary-80'
                        : 'border-neutral-20 bg-white text-neutral-70 hover:border-primary-20 hover:bg-primary-10/40',
                    )}
                  >
                    <OptionIcon
                      aria-hidden="true"
                      className="size-3.5 shrink-0"
                    />
                    <span className="truncate">{option.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-caption text-neutral-60">
              {
                CARD_VISIBILITY_OPTIONS.find(
                  (option) => option.value === cardVisibility,
                )?.description
              }
            </p>
          </div>
        </div>

        <div className="h-px w-full bg-primary-10" />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="flex size-10.5 shrink-0 items-center justify-center rounded-[13px] bg-primary-10 text-primary-70"
            >
              <Lock className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="text-button-sm text-neutral-80">رمز عبور</p>
              <p className="text-caption text-neutral-70">
                {passwordLastChangedLabel}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={onOpenPasswordDialog}
            className="h-9 w-full touch-manipulation rounded-[10px] px-3.5 text-button-sm sm:w-auto"
          >
            تغییر رمز عبور
          </Button>
        </div>
      </div>
    </section>
  );
}
