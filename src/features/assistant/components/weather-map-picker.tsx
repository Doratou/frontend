import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Cloud, Minus, Plus, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatPersianDecimal, resolveLocationName } from '../utils';
import type { WeatherLocation } from '../types';

interface WeatherMapPickerProps {
  cities: WeatherLocation[];
  location: WeatherLocation | null;
  onSelectLocation: (location: WeatherLocation) => void;
  title?: string;
}

const IRAN_CENTER: [number, number] = [32.65, 53.68];
const IRAN_DEFAULT_ZOOM = 5;

function createPinElement(label: string): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.className =
    'flex flex-col items-center -translate-x-1/2 -translate-y-full pointer-events-none';

  const pill = document.createElement('span');
  pill.textContent = label;
  pill.className =
    'mb-1 whitespace-nowrap rounded-full bg-white px-2.5 py-0.5 font-sans text-[11px] font-bold text-[#393a4d] shadow-sm';

  const halo = document.createElement('div');
  halo.className =
    'grid size-14 place-items-center rounded-full bg-[#a1a3c1]/25';

  const pinCircle = document.createElement('div');
  pinCircle.className =
    'grid size-9 place-items-center rounded-full bg-white/95 shadow-md';

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '22');
  svg.setAttribute('height', '22');
  svg.setAttribute('fill', '#a61f23');

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute(
    'd',
    'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z',
  );
  svg.appendChild(path);
  pinCircle.appendChild(svg);
  halo.appendChild(pinCircle);
  wrapper.appendChild(pill);
  wrapper.appendChild(halo);

  return wrapper;
}

export function WeatherMapPicker({
  cities,
  location,
  onSelectLocation,
  title = 'انتخاب موقعیت روی نقشه',
}: WeatherMapPickerProps) {
  'use memo';

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onSelectRef = useRef(onSelectLocation);
  const citiesRef = useRef(cities);
  useEffect(() => {
    onSelectRef.current = onSelectLocation;
  }, [onSelectLocation]);
  useEffect(() => {
    citiesRef.current = cities;
  }, [cities]);

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const blurTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (blurTimerRef.current !== null) {
        window.clearTimeout(blurTimerRef.current);
      }
    };
  }, []);

  const filteredCities = useMemo(() => {
    const query = searchQuery.trim();
    if (!query) return cities.slice(0, 8);
    return cities.filter(
      (city) =>
        city.name.includes(query) || Boolean(city.province?.includes(query)),
    );
  }, [cities, searchQuery]);

  // Initialize Leaflet map once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: IRAN_CENTER,
      zoom: IRAN_DEFAULT_ZOOM,
      minZoom: 4,
      maxZoom: 18,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    map.on('click', (event: L.LeafletMouseEvent) => {
      const latitude = Number(event.latlng.lat.toFixed(4));
      const longitude = Number(event.latlng.lng.toFixed(4));
      onSelectRef.current({
        name: resolveLocationName(latitude, longitude, citiesRef.current),
        latitude,
        longitude,
      });
    });

    mapRef.current = map;

    return () => {
      markerRef.current?.remove();
      markerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Sync marker with selected location
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!location) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }

    const icon = L.divIcon({
      className: 'bg-transparent border-0',
      html: createPinElement(location.name),
      iconSize: [0, 0],
      iconAnchor: [0, -28],
    });

    if (markerRef.current) {
      markerRef.current.setLatLng([location.latitude, location.longitude]);
      markerRef.current.setIcon(icon);
    } else {
      markerRef.current = L.marker([location.latitude, location.longitude], {
        icon,
        interactive: false,
      }).addTo(map);
    }
  }, [location]);

  const handleCityPick = (city: WeatherLocation) => {
    onSelectLocation(city);
    setSearchQuery(city.name);
    setIsSearchOpen(false);
    mapRef.current?.flyTo([city.latitude, city.longitude], 11, {
      duration: 0.7,
    });
  };

  return (
    <section
      aria-label="انتخاب موقعیت روی نقشه"
      className="flex flex-col gap-3 rounded-2xl border border-neutral-20 bg-white p-4"
    >
      {/* Card Header + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-10 text-primary-70"
          >
            <Cloud className="size-4.5" />
          </span>
          <h2 className="text-heading-6 text-primary-80">{title}</h2>
        </div>

        {/* City / Address Search */}
        <div data-city-search className="relative w-full sm:w-64">
          <div className="flex h-11 items-center gap-2 rounded-lg border border-primary-60/70 bg-white px-3 transition-colors focus-within:border-primary-60 focus-within:ring-2 focus-within:ring-primary-20/50 md:h-9">
            <Search className="size-4 shrink-0 text-neutral-50" />
            <input
              type="text"
              aria-label="جستجوی شهر یا آدرس"
              value={searchQuery}
              onFocus={() => {
                if (blurTimerRef.current !== null) {
                  window.clearTimeout(blurTimerRef.current);
                  blurTimerRef.current = null;
                }
                setIsSearchOpen(true);
              }}
              onBlur={(e) => {
                if (
                  e.relatedTarget instanceof Node &&
                  e.currentTarget
                    .closest('[data-city-search]')
                    ?.contains(e.relatedTarget)
                ) {
                  return;
                }
                if (blurTimerRef.current !== null) {
                  window.clearTimeout(blurTimerRef.current);
                }
                blurTimerRef.current = window.setTimeout(() => {
                  setIsSearchOpen(false);
                  blurTimerRef.current = null;
                }, 150);
              }}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              placeholder="جستجوی شهر یا آدرس..."
              className="h-full min-w-0 flex-1 bg-transparent text-(length:--text-input-mobile) text-foreground outline-none placeholder:text-neutral-50 md:text-caption"
            />
          </div>

          {isSearchOpen && filteredCities.length > 0 && (
            <ul
              role="listbox"
              aria-label="نتایج جستجوی شهر"
              className="absolute inset-x-0 top-10.5 z-30 max-h-48 overflow-y-auto rounded-xl border border-neutral-20 bg-white p-1 shadow-lg"
            >
              {filteredCities.map((city) => (
                <li
                  key={city.name}
                  role="option"
                  aria-selected={location?.name === city.name}
                >
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleCityPick(city)}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-start text-caption text-foreground transition-colors hover:bg-secondary-10"
                  >
                    <span className="font-medium">
                      {city.name}
                      {city.province && city.province !== city.name ? (
                        <span className="ms-1.5 text-label-md text-neutral-50">
                          ({city.province})
                        </span>
                      ) : null}
                    </span>
                    <span className="text-label-md text-neutral-50" dir="ltr">
                      {formatPersianDecimal(city.latitude, 2)},{' '}
                      {formatPersianDecimal(city.longitude, 2)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Interactive Leaflet Map of Iran */}
      <div className="relative h-64 w-full overflow-hidden rounded-xl border border-neutral-20 md:h-70">
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Interactive map container supports Enter/Space center selection. */}
        <div
          ref={containerRef}
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Interactive map container must be keyboard-focusable.
          tabIndex={0}
          role="application"
          aria-label="نقشه ایران برای انتخاب موقعیت (برای انتخاب مرکز نقشه Enter بزنید)"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              const center = mapRef.current?.getCenter();
              if (!center) return;
              const latitude = Number(center.lat.toFixed(4));
              const longitude = Number(center.lng.toFixed(4));
              onSelectRef.current({
                name: resolveLocationName(
                  latitude,
                  longitude,
                  citiesRef.current,
                ),
                latitude,
                longitude,
              });
            }
          }}
          className="z-0 size-full cursor-crosshair focus-visible:outline-2 focus-visible:outline-ring"
        />

        {/* Zoom Controls (+ / -) */}
        <div className="absolute end-3 top-3 z-20 flex flex-col overflow-hidden rounded-lg border border-neutral-20 bg-white/95 shadow-xs">
          <button
            type="button"
            aria-label="بزرگ‌نمایی نقشه"
            onClick={() => mapRef.current?.zoomIn()}
            className="grid size-8 place-items-center text-foreground transition-colors hover:bg-primary-10"
          >
            <Plus className="size-4" />
          </button>
          <div className="h-px bg-neutral-20" />
          <button
            type="button"
            aria-label="کوچک‌نمایی نقشه"
            onClick={() => mapRef.current?.zoomOut()}
            className="grid size-8 place-items-center text-foreground transition-colors hover:bg-primary-10"
          >
            <Minus className="size-4" />
          </button>
        </div>

        {/* Empty prompt overlay */}
        {location === null ? (
          <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center px-4">
            <div className="flex items-center gap-2.5 rounded-xl border border-neutral-20 bg-white/95 px-4 py-2.5 shadow-sm">
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary-10 text-primary-70">
                <Search className="size-4" />
              </span>
              <span className="text-caption font-medium text-neutral-70">
                روی نقشه کلیک کنید تا موقعیت پیش‌بینی را انتخاب کنید
              </span>
            </div>
          </div>
        ) : (
          <div
            className={cn(
              'pointer-events-none absolute end-3 bottom-3 z-20 rounded-lg border border-neutral-20 bg-white/95 px-3 py-1.5 text-label-md font-medium text-neutral-60 shadow-xs',
            )}
          >
            عرض و طول جغرافیایی:{' '}
            <span dir="ltr" className="font-bold text-foreground">
              {formatPersianDecimal(location.latitude, 3)} ,{' '}
              {formatPersianDecimal(location.longitude, 3)}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
