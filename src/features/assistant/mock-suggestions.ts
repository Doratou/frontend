import type {
  CreateTripSuggestionPayload,
  SubmitTripSuggestionResult,
  SuggestedItem,
  TripSuggestion,
  TripSuggestionsPage,
} from './types';

let nextSuggestionId = 49;

let mockSuggestionsStore: TripSuggestion[] = [
  {
    id: 48,
    groupId: 5,
    cityName: 'رامسر',
    latitude: 36.9,
    longitude: 50.65,
    startDate: '2026-12-03',
    endDate: '2026-12-06',
    peopleCount: 4,
    tripType: 'forest_nature',
    accommodation: 'tent',
    summary:
      'وسایل پیشنهادی سفر جنگلی رامسر متناسب با هوای مرطوب آماده شده‌اند.',
    status: 'COMPLETED',
    items: [
      {
        name: 'کفش مناسب پیاده‌روی',
        priority: 'ضروری',
        reason: 'برای مسیرهای طبیعت‌گردی و خاکی جنگل مناسب است.',
        scope: 'PERSONAL',
      },
      {
        name: 'مسواک و لوازم بهداشتی',
        priority: 'ضروری',
        reason: 'وسایل بهداشتی شخصی برای هر نفر جداگانه لازم است.',
        scope: 'PERSONAL',
      },
      {
        name: 'کیسه‌خواب گرم',
        priority: 'ضروری',
        reason: 'دمای شب‌های رامسر به حدود ۶ درجه می‌رسد.',
        scope: 'PERSONAL',
      },
      {
        name: 'چادر ۴ نفره ضدآب',
        priority: 'ضروری',
        reason: 'برای چهار نفر و سه شب اقامت در طبیعت کافی است.',
        scope: 'GROUP',
      },
      {
        name: 'فلاکس چای و ظروف مشترک',
        priority: 'پیشنهادی',
        reason: 'یک ست برای استفاده کل اکیپ در کمپ کافی است.',
        scope: 'GROUP',
      },
      {
        name: 'کاپشن بادگیر',
        priority: 'پیشنهادی',
        reason: 'باد و رطوبت ساحلی در عصرها محسوس است.',
        scope: 'PERSONAL',
      },
      {
        name: 'کرم ضدآفتاب',
        priority: 'پیشنهادی',
        reason: 'احتمال آفتاب در روز دوم سفر بالا است.',
        scope: 'PERSONAL',
      },
      {
        name: 'پاوربانک',
        priority: 'پیشنهادی',
        reason: 'برای شارژ گوشی در مسیر و اقامتگاه ضروری است.',
        scope: 'PERSONAL',
      },
      {
        name: 'چراغ‌قوه‌ی کمپ',
        priority: 'اختیاری',
        reason: 'برای روشنایی محوطه چادر برای کل گروه.',
        scope: 'GROUP',
      },
      {
        name: 'دوربین عکاسی',
        priority: 'اختیاری',
        reason: 'برای ثبت منظره‌های جنگل و ساحل.',
        scope: 'GROUP',
      },
    ],
    createdAt: '2026-12-01T10:30:00Z',
  },
  {
    id: 47,
    groupId: 5,
    cityName: 'ماسوله',
    latitude: 37.155,
    longitude: 48.989,
    startDate: '2026-12-07',
    endDate: '2026-12-09',
    peopleCount: 5,
    tripType: 'mountain_hiking',
    accommodation: 'guesthouse',
    summary: 'چک‌لیست سفر کوهستانی ماسوله با تمرکز بر لباس گرم و پیاده‌روی.',
    status: 'COMPLETED',
    items: [
      {
        name: 'پانچو یا بارانی سبک',
        priority: 'ضروری',
        reason: 'احتمال بارندگی در ارتفاعات ماسوله بالاست.',
        scope: 'PERSONAL',
      },
      {
        name: 'پلیور پشمی',
        priority: 'ضروری',
        reason: 'هوای شب‌های کوهستانی سرد است.',
        scope: 'PERSONAL',
      },
      {
        name: 'فلاکس چای',
        priority: 'پیشنهادی',
        reason: 'برای نوشیدنی گرم در مسیر پیاده‌روی.',
        scope: 'GROUP',
      },
    ],
    createdAt: '2026-11-29T15:15:00Z',
  },
  {
    id: 46,
    groupId: 5,
    cityName: 'شیراز',
    latitude: 29.5918,
    longitude: 52.5837,
    startDate: '2026-12-04',
    endDate: '2026-12-07',
    peopleCount: 2,
    tripType: 'cultural_historical',
    accommodation: 'hotel',
    summary: 'وسایل مناسب برای گشت‌وگذار تاریخی و عکاسی در شیراز.',
    status: 'COMPLETED',
    items: [
      {
        name: 'کتانی راحت',
        priority: 'ضروری',
        reason: 'برای پیاده‌روی طولانی در اماکن تاریخی.',
        scope: 'PERSONAL',
      },
      {
        name: 'عینک آفتابی',
        priority: 'پیشنهادی',
        reason: 'آفتاب نیمروز در فضای باز حافظیه و تخت جمشید.',
        scope: 'PERSONAL',
      },
      {
        name: 'سه پایه و دوربین عکاسی گروه',
        priority: 'اختیاری',
        reason: 'برای ثبت عکس‌های دسته‌جمعی در اماکن تاریخی.',
        scope: 'GROUP',
      },
    ],
    createdAt: '2026-11-28T11:00:00Z',
  },
  {
    id: 45,
    groupId: 5,
    cityName: 'کیش',
    latitude: 26.5325,
    longitude: 53.9868,
    startDate: '2026-12-09',
    endDate: '2026-12-13',
    peopleCount: 3,
    tripType: 'beach',
    accommodation: 'villa',
    summary: 'تجهیزات ساحلی و تفریحات آبی برای سفر ۴ روزه به کیش.',
    status: 'COMPLETED',
    items: [
      {
        name: 'لباس نخی خنک',
        priority: 'ضروری',
        reason: 'رطوبت و دمای معتدل جزیره در طول روز.',
        scope: 'PERSONAL',
      },
      {
        name: 'لوازم شنا و حوله شخصی',
        priority: 'ضروری',
        reason: 'برای تفریحات آبی و ساحل.',
        scope: 'PERSONAL',
      },
      {
        name: 'کلاه لبه‌دار',
        priority: 'پیشنهادی',
        reason: 'محافظت در برابر آفتاب ساحلی.',
        scope: 'PERSONAL',
      },
      {
        name: 'اسپیکر بلوتوثی و بازی گروهی',
        priority: 'اختیاری',
        reason: 'برای دورهمی‌های عصرانه اکیپ در ویلا.',
        scope: 'GROUP',
      },
    ],
    createdAt: '2026-11-26T09:20:00Z',
  },
  {
    id: 44,
    groupId: 5,
    cityName: 'اصفهان',
    latitude: 32.6546,
    longitude: 51.668,
    startDate: '2026-12-11',
    endDate: '2026-12-13',
    peopleCount: 6,
    tripType: 'city_tour',
    accommodation: 'hotel',
    summary: 'چک‌لیست گروهی ۶ نفره برای شهرگردی در اصفهان.',
    status: 'COMPLETED',
    items: [
      {
        name: 'بطری آب قابل حمل',
        priority: 'ضروری',
        reason: 'برای گشت‌وگذار روزانه در میدان نقش جهان.',
        scope: 'PERSONAL',
      },
      {
        name: 'پاوربانک',
        priority: 'پیشنهادی',
        reason: 'برای استفاده از نقشه و عکاسی در طول روز.',
        scope: 'PERSONAL',
      },
      {
        name: 'سه‌راهی برق چندپورت',
        priority: 'پیشنهادی',
        reason: 'برای شارژ همزمان گوشی‌های ۶ نفر در اتاق هتل.',
        scope: 'GROUP',
      },
    ],
    createdAt: '2026-11-24T17:45:00Z',
  },
  {
    id: 43,
    groupId: 5,
    cityName: 'تهران',
    latitude: 35.6892,
    longitude: 51.389,
    startDate: '2026-12-14',
    endDate: '2026-12-15',
    peopleCount: 2,
    tripType: 'picnic',
    accommodation: 'none_day_trip',
    summary: 'فهرست وسایل پیک‌نیک یک‌روزه در اطراف تهران.',
    status: 'COMPLETED',
    items: [
      {
        name: 'زیرانداز ضدآب',
        priority: 'ضروری',
        reason: 'برای نشستن راحت در فضای سبز.',
        scope: 'GROUP',
      },
      {
        name: 'جعبه کمک‌های اولیه کوچک',
        priority: 'پیشنهادی',
        reason: 'برای احتیاط در سفرهای یک‌روزه.',
        scope: 'GROUP',
      },
      {
        name: 'لیوان و قاشق شخصی',
        priority: 'پیشنهادی',
        reason: 'برای رعایت بهداشت فردی در پیک‌نیک.',
        scope: 'PERSONAL',
      },
    ],
    createdAt: '2026-11-22T08:10:00Z',
  },
  {
    id: 42,
    groupId: 5,
    cityName: 'رامسر',
    latitude: 36.9,
    longitude: 50.65,
    startDate: '2026-12-02',
    endDate: '2026-12-04',
    peopleCount: 4,
    tripType: 'road_trip',
    accommodation: 'villa',
    summary: 'وسایل سفر جاده‌ای و اقامت در ویلای رامسر.',
    status: 'COMPLETED',
    items: [
      {
        name: 'کابل شارژ فندکی خودرو',
        priority: 'ضروری',
        reason: 'برای مسیر جاده‌ای چالوس تا رامسر.',
        scope: 'GROUP',
      },
      {
        name: 'مسواک و حوله دستی',
        priority: 'ضروری',
        reason: 'اقلام بهداشتی شخصی برای هر مسافر.',
        scope: 'PERSONAL',
      },
      {
        name: 'ساعت هوشمند یا چراغ قوه',
        priority: 'اختیاری',
        reason: 'برای پیاده‌روی عصرگاهی کنار دریا.',
        scope: 'PERSONAL',
      },
    ],
    createdAt: '2026-11-20T14:00:00Z',
  },
  {
    id: 41,
    groupId: 5,
    cityName: 'یزد',
    latitude: 31.8974,
    longitude: 54.3569,
    startDate: '2026-12-05',
    endDate: '2026-12-08',
    peopleCount: 3,
    tripType: 'desert',
    accommodation: 'guesthouse',
    summary: 'تجهیزات کویرگردی و شب‌مانی در بوم‌گردی یزد.',
    status: 'COMPLETED',
    items: [
      {
        name: 'ژاکت گرم شبانه',
        priority: 'ضروری',
        reason: 'اختلاف دمای شب و روز در کویر زیاد است.',
        scope: 'PERSONAL',
      },
      {
        name: 'عینک آفتابی و کرم مرطوب‌کننده',
        priority: 'پیشنهادی',
        reason: 'برای هوای خشک و آفتابی کویر.',
        scope: 'PERSONAL',
      },
      {
        name: 'چراغ قوه کمپینگ اکیپ',
        priority: 'پیشنهادی',
        reason: 'برای رصد ستارگان و مسیر شبانه کویر.',
        scope: 'GROUP',
      },
    ],
    createdAt: '2026-11-18T12:30:00Z',
  },
];

export function getMockTripSuggestionsPage(
  page = 1,
  limit = 6,
): TripSuggestionsPage {
  const start = (page - 1) * limit;
  const items = mockSuggestionsStore.slice(start, start + limit);
  return {
    items,
    page,
    limit,
    total: mockSuggestionsStore.length,
  };
}

export function getMockTripSuggestionById(
  suggestionId: number | string,
): TripSuggestion {
  const numericId = Number(suggestionId);
  const found = mockSuggestionsStore.find((item) => item.id === numericId);
  if (!found) {
    throw new Error('پیشنهاد سفر مورد نظر پیدا نشد.');
  }
  return found;
}

export async function createMockTripSuggestion(
  groupId: string,
  payload: CreateTripSuggestionPayload,
): Promise<SubmitTripSuggestionResult> {
  await new Promise((resolve) => setTimeout(resolve, 600));

  const summary = `وسایل پیشنهادی سفر ${payload.city_name} برای ${payload.people_count} نفر آماده شده‌اند.`;
  const items: SuggestedItem[] = [
    {
      name: 'کارت شناسایی و مدارک سفر',
      priority: 'ضروری',
      reason: 'برای پذیرش در اقامتگاه و مسیر سفر لازم است.',
      scope: 'PERSONAL',
    },
    {
      name: 'مسواک و لوازم بهداشتی شخصی',
      priority: 'ضروری',
      reason: 'هر فرد باید وسایل بهداشتی خود را جداگانه همراه داشته باشد.',
      scope: 'PERSONAL',
    },
    {
      name: 'لباس مناسب فصل و کفش راحت',
      priority: 'ضروری',
      reason: `متناسب با شرایط آب‌وهوایی ${payload.city_name}.`,
      scope: 'PERSONAL',
    },
    {
      name: 'جعبه کمک‌های اولیه گروهی',
      priority: 'ضروری',
      reason: 'یک بسته برای کل اکیپ در موارد پیش‌بینی‌نشده کافی است.',
      scope: 'GROUP',
    },
    {
      name: 'پاوربانک چندپورت و سه‌راهی برق',
      priority: 'پیشنهادی',
      reason: 'برای شارژ همزمان گوشی‌های اعضای اکیپ در اقامتگاه.',
      scope: 'GROUP',
    },
    {
      name: 'دوربین یا سه پایه موبایل',
      priority: 'اختیاری',
      reason: 'برای ثبت خاطرات اکیپ در سفر.',
      scope: 'GROUP',
    },
  ];

  const createdAt = new Date().toISOString();
  const id = nextSuggestionId++;

  const created: TripSuggestion = {
    id,
    groupId: Number(groupId) || 1,
    cityName: payload.city_name,
    latitude: payload.lat,
    longitude: payload.lng,
    startDate: payload.start_date,
    endDate: payload.end_date,
    peopleCount: payload.people_count,
    tripType: payload.trip_type,
    accommodation: payload.accommodation,
    summary: '',
    status: 'PENDING',
    items: [],
    createdAt,
  };

  mockSuggestionsStore = [created, ...mockSuggestionsStore];

  // Simulate async background worker completing the suggestion.
  setTimeout(() => {
    mockSuggestionsStore = mockSuggestionsStore.map((item) =>
      item.id === id ? { ...item, status: 'COMPLETED', summary, items } : item,
    );
  }, 3500);

  return {
    id,
    status: 'PENDING',
    createdAt,
  };
}
