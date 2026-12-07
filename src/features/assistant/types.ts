export type AssistantTab = 'weather' | 'checklist';

export type WeatherCondition = 'cloudy' | 'partly-cloudy' | 'rainy' | 'sunny';

export interface WeatherLocation {
  name: string;
  latitude: number;
  longitude: number;
  province?: string;
  slug?: string;
}

export interface WeatherQueryParams {
  lat: number;
  lng: number;
  startDate: string;
  endDate: string;
}

export type TripType =
  | 'city_tour'
  | 'beach'
  | 'camping'
  | 'mountain_hiking'
  | 'picnic'
  | 'skiing'
  | 'desert'
  | 'forest_nature'
  | 'cultural_historical'
  | 'road_trip'
  | 'other';

export type TripTransport =
  | 'private_car'
  | 'bus'
  | 'train'
  | 'plane'
  | 'motorcycle'
  | 'bicycle'
  | 'on_foot'
  | 'mixed';

export type TripAccommodation =
  | 'tent'
  | 'hotel'
  | 'villa'
  | 'guesthouse'
  | 'friends_family'
  | 'none_day_trip';

export type TripMealPlan = 'self_cooking' | 'restaurant' | 'bbq' | 'mixed';

export type TripTimeOfDay = 'daytime' | 'evening_night' | 'overnight';

export type TripCompanion =
  'children' | 'infant' | 'elderly' | 'pet' | 'person_with_disability' | 'none';

export type TripActivity =
  | 'swimming'
  | 'hiking'
  | 'photography'
  | 'fishing'
  | 'bbq'
  | 'camp_cooking'
  | 'skiing'
  | 'water_sports'
  | 'cycling'
  | 'sightseeing'
  | 'shopping'
  | 'night_party';

export type ChecklistItemScope = 'GROUP' | 'PERSONAL';

export interface SuggestedItem {
  name: string;
  priority: string;
  reason: string;
  scope?: ChecklistItemScope;
}

export interface CreateTripSuggestionPayload {
  city_name: string;
  lat: number;
  lng: number;
  start_date: string;
  end_date: string;
  people_count: number;
  trip_type?: TripType;
  transport?: TripTransport;
  accommodation?: TripAccommodation;
  meal_plan?: TripMealPlan;
  time_of_day?: TripTimeOfDay;
  companions?: TripCompanion[];
  activities?: TripActivity[];
  notes?: string;
}

export type TripSuggestionStatus =
  'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface SubmitTripSuggestionResult {
  id: number;
  status: TripSuggestionStatus;
  createdAt: string;
}

export interface TripSuggestion {
  id: number;
  groupId: number;
  cityName: string;
  latitude: number;
  longitude: number;
  startDate: string;
  endDate: string;
  peopleCount: number;
  tripType?: string;
  accommodation?: string;
  summary: string;
  status: TripSuggestionStatus;
  errorMessage?: string | null;
  items: SuggestedItem[];
  createdAt: string;
}

export interface TripSuggestionsPage {
  items: TripSuggestion[];
  page: number;
  limit: number;
  total: number;
}

export interface CurrentWeather {
  temperature: number;
  condition: WeatherCondition;
  conditionLabel: string;
  wmoCode: number;
  windSpeedKmh: number;
  timezone: string;
  localTime: string;
  dateLabel: string;
  latitude: number;
  longitude: number;
}

export interface DailyForecastItem {
  dateApi: string;
  dateLabel: string;
  weekdayLabel: string;
  condition: WeatherCondition;
  conditionLabel: string;
  tempMax: number;
  tempMin: number;
  precipitationProbability: number;
  precipitationSumMm: number;
}

export interface WeatherForecast {
  current: CurrentWeather;
  daily: DailyForecastItem[];
  rangeLabel: string;
}
