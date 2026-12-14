# پریمیوم (`premium`)

بخش مدیریت اشتراک پریمیوم اکیپ (مسیر `/group/:groupId/premium` در `src/app/pages/group/premium.tsx`) شامل ساخت پلن اولیه برای مالک، استعلام زنده قیمت، پرداخت idempotent با توکن کیف پول، تمدید و افزایش ظرفیت/فضا/همیار، نمایش وضعیت و تاریخچه پرداخت‌ها برای مالک و اعضا، و ثبت یا به‌روزرسانی هزینه پریمیوم در دنگ.

## ساختار فایل‌ها

- `config.ts` — ثابت‌های دامنه (`BASE_STORAGE_MIB`، `STORAGE_STEP_MIB`، `INITIAL_FREE_HAMYAR_USES`، `EXPIRY_WARNING_DAYS`، مقادیر پیش‌فرض سازنده پلن و مودال تمدید).
- `types.ts` — مدل‌های دامنه (`GroupPlan`، `PremiumQuote`، `PremiumPayment`، `PremiumPaymentsResponse`، `PremiumPurchaseResponse`، `PremiumTopUpKind`، `DongShareState`).
- `format.ts`، `utils.ts`، `top-up-meta.ts` و `premium-draft.ts` — فرمت فارسی توکن/تومان/مگابایت/تاریخ، ابزارک‌های محاسباتی، متادیتای مودال‌های تمدید و افزایش ظرفیت، و ذخیره موقت فرم در `sessionStorage` هنگام انتقال به کیف پول.
- `api/`
  - `paths.ts` — مسیرهای نسبی به `VITE_API_BASE_URL` (`/groups/:groupId/plan` و `/groups/:groupId/premium/...`).
  - `contracts.ts` و `mappers.ts` — اسکیماهای Zod و نگاشت DTO به مدل‌های کلاینت با `unwrapEnvelope`.
  - `premium-error.ts` — نگاشت کدهای خطای بک‌اند (`extractApiErrorCode`) به پیام‌های فارسی.
  - `query-keys.ts` — `premiumKeys` مبتنی بر `ROOT_QUERY_KEYS.premium`.
  - `get-group-plan.ts`، `quote-premium.ts`، `purchase-premium.ts`، `get-premium-payments.ts`، `share-premium-payments.ts` — توابع مجزای هر endpoint.
- `hooks/` — `use-group-plan.ts`، `use-premium-payments.ts`، `use-premium-quote.ts`، `use-purchase-premium.ts`، `use-share-premium-payments.ts`، `use-debounced-value.ts`.
- `components/` — `PremiumPageView.tsx`، `PremiumBanner.tsx`، `PremiumInfoDialog.tsx` (راهنمای امکانات، نحوه پرداخت و قوانین انقضا)، `PremiumNormalOwnerSection.tsx`، `PremiumNormalMemberSection.tsx`، `PremiumActiveSection.tsx`، `PremiumStepper.tsx` (مبتنی بر `@base-ui/react/number-field` و `Button`)، `PremiumSummaryCard.tsx`، `PremiumSummaryTotals.tsx`، `PremiumQuoteErrorAlert.tsx`، `PremiumStatusCard.tsx`، `PremiumPaymentsCard.tsx`، `PremiumDongExpenseCard.tsx`، `PremiumTopUpModal.tsx` (مبتنی بر `Dialog` و `DialogTitleBar`)، `PremiumTopUpPreview.tsx` و `PremiumExpiryBanner.tsx`.
