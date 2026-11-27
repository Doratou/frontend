import sample1 from '@/assets/gallery/sample-1.jpg';
import sample2 from '@/assets/gallery/sample-2.jpg';
import sample3 from '@/assets/gallery/sample-3.jpg';
import sample4 from '@/assets/gallery/sample-4.jpg';
import sample5 from '@/assets/gallery/sample-5.jpg';
import sample6 from '@/assets/gallery/sample-6.jpg';
import type { GalleryAlbum } from '@/features/gallery/types';

const BASE_TIME = Date.UTC(2026, 6, 1, 18, 40);

export const GALLERY_SAMPLE_ASSETS = [
  { label: 'نمونه ۱', src: sample1, fileName: 'sample-1.jpg' },
  { label: 'نمونه ۲', src: sample2, fileName: 'sample-2.jpg' },
  { label: 'نمونه ۳', src: sample3, fileName: 'sample-3.jpg' },
  { label: 'نمونه ۴', src: sample4, fileName: 'sample-4.jpg' },
  { label: 'نمونه ۵', src: sample5, fileName: 'sample-5.jpg' },
  { label: 'نمونه ۶', src: sample6, fileName: 'sample-6.jpg' },
] as const;

const SEED_PHOTOS = [
  {
    id: 'mock-p-1',
    title: 'درخت شکوفه‌های صورتی',
    description: 'پیاده‌روی کنار جویبار و شکوفه‌های بهاری.',
    url: sample1,
    creator: { id: 'u-1', name: 'علی رضایی' },
  },
  {
    id: 'mock-p-2',
    title: 'غروب کنار ساحل گل‌زار',
    description:
      'چادرها را همین‌جا زدیم و غروب کنار دریا نشستیم. هوا عالی بود و آسمان پر از رنگ؛ یکی از بهترین روزهای سفر.',
    url: sample2,
    creator: { id: 'u-2', name: 'مریم احمدی' },
  },
  {
    id: 'mock-p-3',
    title: 'پرتره میان شاخه‌های کاج',
    description: 'نور صبحگاهی میان درختان جنگل.',
    url: sample3,
    creator: { id: 'u-3', name: 'سارا محمدی' },
  },
  {
    id: 'mock-p-4',
    title: 'اسکله گل‌باران',
    description: 'مسیر چوبی رو به دریا در طلوع آفتاب.',
    url: sample4,
    creator: { id: 'u-2', name: 'مریم احمدی' },
  },
  {
    id: 'mock-p-5',
    title: 'غروب طلایی روی آب',
    description: 'انعکاس خورشید و ابرهای درخشان روی دریاچه.',
    url: sample5,
    creator: { id: 'u-1', name: 'علی رضایی' },
  },
  {
    id: 'mock-p-6',
    title: 'دره سرسبز کوهستان',
    description: 'چشم‌انداز رودخانه از بالای صخره.',
    url: sample6,
    creator: { id: 'u-3', name: 'سارا محمدی' },
  },
] as const;

export function createMockAlbums(groupId: string): GalleryAlbum[] {
  const configs = [
    {
      id: 'mock-album-1',
      title: 'سفر شمال ۱۴۰۵',
      description: 'خاطرات سه روز اقامت در جنگل‌های گیلان',
      creator: { id: 'u-1', name: 'علی رضایی' },
      coverUrl: sample6,
      photoIndices: [0, 1, 2, 3, 4, 5, 1, 3, 4, 0, 5, 2],
    },
    {
      id: 'mock-album-2',
      title: 'کمپ تابستانی',
      description: 'شب‌های کنار دریاچه و آتش‌کمپ',
      creator: { id: 'u-2', name: 'مریم احمدی' },
      coverUrl: sample5,
      photoIndices: [4, 1, 5, 0, 3, 2],
    },
    {
      id: 'mock-album-3',
      title: 'ساحل و گل‌زار',
      description: 'غروب‌های بهاری در کنار صخره‌های ساحلی',
      creator: { id: 'u-3', name: 'سارا محمدی' },
      coverUrl: sample2,
      photoIndices: [1, 3, 0, 4, 5, 2],
    },
    {
      id: 'mock-album-4',
      title: 'باغ شکوفه‌ها',
      description: 'طبیعت‌گردی بهاری و عکس‌های دسته‌جمعی',
      creator: { id: 'u-1', name: 'علی رضایی' },
      coverUrl: sample1,
      photoIndices: [0, 2, 3, 5, 1, 4],
    },
    {
      id: 'mock-album-5',
      title: 'اسکله رویایی',
      description: 'طلوع آفتاب و قدم‌زدن روی اسکله چوبی',
      creator: { id: 'u-2', name: 'مریم احمدی' },
      coverUrl: sample4,
      photoIndices: [3, 4, 1, 0, 2, 5],
    },
    {
      id: 'mock-album-6',
      title: 'جنگل کاج',
      description: 'کوهنوردی صبح جمعه با بچه‌ها',
      creator: { id: 'u-3', name: 'سارا محمدی' },
      coverUrl: sample3,
      photoIndices: [2, 5, 0, 4, 3, 1],
    },
  ];

  return configs.map((cfg, albumIndex) => ({
    id: cfg.id,
    groupId,
    title: cfg.title,
    description: cfg.description,
    coverUrl: cfg.coverUrl,
    creator: cfg.creator,
    createdAt: BASE_TIME - albumIndex * 86_400_000,
    photos: cfg.photoIndices.flatMap((photoIdx, index) => {
      const photo = SEED_PHOTOS[photoIdx];
      if (!photo) return [];
      return [
        {
          id: `${cfg.id}-${photo.id}-${index}`,
          albumId: cfg.id,
          title: photo.title,
          description: photo.description,
          url: photo.url,
          creator: photo.creator,
          createdAt: BASE_TIME - index * 3_600_000,
        },
      ];
    }),
  }));
}
