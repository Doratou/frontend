# دوستان (`friends`)

بخش دوستان (مسیر `/home/friends` در `src/app/pages/home/friends.tsx`) شامل فهرست دوستان، افزودن دوست با **کد دوستی**، درخواست‌های دریافتی و ارسالی (تایید، رد، لغو)، حذف دوست و مشاهدهٔ اکیپ‌های مشترک.

## ساختار فایل‌ها

- `config.ts` — اندازهٔ صفحه در موبایل، تعداد پیش‌نمایش درخواست‌ها، مثال و تأخیر جستجوی کد دوستی.
- `types.ts` — مدل‌های `Friend`, `FriendRequest`, `FriendUser`, `MutualGroup`.
- `utils.ts` — نرمال‌سازی و اعتبارسنجی کد دوستی (`DR-` + ۵ یا ۱۲ نویسه)، `paginate` و `getPageItems`.
- `format.ts` — تاریخ شمسی و ساعت (به وقت تهران).
- `api/`
  - `friendship-http.ts` و `friendship-error.ts` — مسیرها، `unwrap` مشترک و `FriendshipError` با پیام فارسی برای کدهای خطای بک‌اند.
  - `contracts.ts` — schemaهای zod و نگاشت DTO.
  - `query-keys.ts` — `friendKeys` (`all`, `list`, `requests`, `lookup`, `mutualGroups`).
  - `get-friends.ts`, `get-friend-requests.ts`, `get-mutual-groups.ts`, `find-user-by-friend-code.ts`.
  - `send-friend-request.ts`, `accept-friend-request.ts`, `reject-friend-request.ts`, `cancel-friend-request.ts`, `remove-friend.ts`.
- `hooks/` — `use-friend-code-lookup.ts` (جستجوی دیبانس‌شده) و `use-friend-mutations.ts`.
- `components/` — `friends-view.tsx` (ریشه)، `friends-table.tsx` (دسکتاپ)، `friends-mobile-layout.tsx` (تب‌ها و صفحه‌بندی)، `friend-requests-card.tsx`, `friend-request-list.tsx`, `friend-request-row.tsx`, `friend-code-card.tsx`, `add-friend-dialog.tsx`, `shared-groups-dialog.tsx`, `friends-pagination.tsx`.

## نکات

- فرستادن درخواست دو مرحله دارد: اول جستجوی کد دوستی کامل (`GET /users/by-friend-code/:code`) و نمایش نام و تصویر، بعد ارسال `data.id` همان کاربر. خود کد دوستی هرگز به‌عنوان `receiver_user_id` فرستاده نمی‌شود.
- فهرست‌ها با `fetchAllPages` کامل گرفته می‌شوند و صفحه‌بندی موبایل سمت کلاینت است.
- پس از هر عملیات نوشتن، همهٔ کش‌های `friendKeys.all` باطل می‌شوند.
- کد دوستی و شناسهٔ کاربر فعلی را صفحه (`app/pages/home/friends.tsx`) از `useAuthStore` می‌خواند و به‌صورت prop پایین می‌دهد، چون فیچرها اجازهٔ import از هم را ندارند.
- تصویر کاربران با `friend-avatar.tsx` از روی `avatar_attachment_id` و با `useAttachmentUrl` (مثل بقیهٔ برنامه) بارگذاری می‌شود.
