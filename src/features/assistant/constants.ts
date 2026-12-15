import type {
  TripAccommodation,
  TripActivity,
  TripCompanion,
  TripMealPlan,
  TripTimeOfDay,
  TripTransport,
  TripType,
} from './types';

export const TRIP_TYPE_OPTIONS: { value: TripType; label: string }[] = [
  { value: 'city_tour', label: 'شهرگردی' },
  { value: 'beach', label: 'ساحل' },
  { value: 'camping', label: 'کمپینگ' },
  { value: 'mountain_hiking', label: 'کوهنوردی' },
  { value: 'picnic', label: 'پیک‌نیک' },
  { value: 'skiing', label: 'اسکی' },
  { value: 'desert', label: 'کویر' },
  { value: 'forest_nature', label: 'جنگل و طبیعت' },
  { value: 'cultural_historical', label: 'فرهنگی و تاریخی' },
  { value: 'road_trip', label: 'سفر جاده‌ای' },
  { value: 'other', label: 'سایر' },
];

export const TRIP_TIME_OPTIONS: { value: TripTimeOfDay; label: string }[] = [
  { value: 'daytime', label: 'روز' },
  { value: 'evening_night', label: 'عصر و شب' },
  { value: 'overnight', label: 'شبانه' },
];

export const TRIP_TRANSPORT_OPTIONS: {
  value: TripTransport;
  label: string;
}[] = [
  { value: 'private_car', label: 'خودروی شخصی' },
  { value: 'bus', label: 'اتوبوس' },
  { value: 'train', label: 'قطار' },
  { value: 'plane', label: 'هواپیما' },
  { value: 'motorcycle', label: 'موتورسیکلت' },
  { value: 'bicycle', label: 'دوچرخه' },
  { value: 'on_foot', label: 'پیاده' },
  { value: 'mixed', label: 'ترکیبی' },
];

export const TRIP_ACCOMMODATION_OPTIONS: {
  value: TripAccommodation;
  label: string;
}[] = [
  { value: 'tent', label: 'چادر' },
  { value: 'hotel', label: 'هتل' },
  { value: 'villa', label: 'ویلا' },
  { value: 'guesthouse', label: 'اقامتگاه' },
  { value: 'friends_family', label: 'خانه‌ی دوستان و آشنایان' },
  { value: 'none_day_trip', label: 'بدون اقامت (سفر یک‌روزه)' },
];

export const TRIP_MEAL_OPTIONS: { value: TripMealPlan; label: string }[] = [
  { value: 'self_cooking', label: 'پخت‌وپز شخصی' },
  { value: 'restaurant', label: 'رستوران' },
  { value: 'bbq', label: 'کباب و باربیکیو' },
  { value: 'mixed', label: 'ترکیبی' },
];

export const TRIP_COMPANION_OPTIONS: {
  value: TripCompanion;
  label: string;
}[] = [
  { value: 'children', label: 'کودک' },
  { value: 'infant', label: 'نوزاد' },
  { value: 'elderly', label: 'سالمند' },
  { value: 'pet', label: 'حیوان خانگی' },
  { value: 'person_with_disability', label: 'فرد دارای معلولیت' },
  { value: 'none', label: 'هیچ‌کدام' },
];

export const TRIP_ACTIVITY_OPTIONS: { value: TripActivity; label: string }[] = [
  { value: 'swimming', label: 'شنا' },
  { value: 'hiking', label: 'پیاده‌روی' },
  { value: 'photography', label: 'عکاسی' },
  { value: 'fishing', label: 'ماهیگیری' },
  { value: 'bbq', label: 'کباب' },
  { value: 'camp_cooking', label: 'آشپزی کمپ' },
  { value: 'skiing', label: 'اسکی' },
  { value: 'water_sports', label: 'ورزش‌های آبی' },
  { value: 'cycling', label: 'دوچرخه‌سواری' },
  { value: 'sightseeing', label: 'گردش و بازدید' },
  { value: 'shopping', label: 'خرید' },
  { value: 'night_party', label: 'مهمانی شبانه' },
];

export const TRIP_TYPE_LABELS: Record<string, string> = Object.fromEntries(
  TRIP_TYPE_OPTIONS.map((o) => [o.value, o.label]),
);

export const TRIP_ACCOMMODATION_LABELS: Record<string, string> =
  Object.fromEntries(TRIP_ACCOMMODATION_OPTIONS.map((o) => [o.value, o.label]));
