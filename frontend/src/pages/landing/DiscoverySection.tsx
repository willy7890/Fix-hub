import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { BadgeCheck, ChevronDown, LocateFixed, Loader2, MapPin, Search, Star, X } from 'lucide-react'
import { useI18n } from '@/context/I18nContext'
import { useAuth } from '@/context/AuthContext'
import { getDistrictByName, getRegionByName, haversineKm, nearestTanzaniaLocation, tanzaniaRegions } from '@/data/tanzania'
import type { TranslationKey } from '@/i18n/dictionary'
import { publicFundis } from '@/services/publicFundis'
import type { FundiCategory } from '@/services/publicFundis'
import { cn } from '@/utils/cn'

type CategoryFilter = 'all' | FundiCategory
type LocationState = 'idle' | 'locating' | 'found' | 'denied'

interface NearbyLocation {
  region: string
  district: string
  lat: number
  lng: number
}

const categories: Array<{ id: CategoryFilter; labelKey: TranslationKey; image: string }> = [
  { id: 'all', labelKey: 'landing.categories.all', image: '/images/emmanuel-ikwuegbu-_2AlIm-F6pw-unsplash.jpg' },
  { id: 'electrical', labelKey: 'landing.categories.electrical', image: '/images/emmanuel-ikwuegbu-_2AlIm-F6pw-unsplash.jpg' },
  { id: 'carpentry', labelKey: 'landing.categories.carpentry', image: '/images/vatsal-tyagi-ZrJh5YCSadI-unsplash.jpg' },
  { id: 'it', labelKey: 'landing.categories.it', image: '/images/sammyayot254-x2uFyKJhDGE-unsplash.jpg' },
  { id: 'repairs', labelKey: 'landing.categories.repairs', image: '/images/gowtham-agm-uXm0GN-7v7M-unsplash.jpg' },
  { id: 'engineering', labelKey: 'landing.categories.engineering', image: '/images/sikwe-scarter-IH_9wWlo3UA-unsplash.jpg' },
]

function formatRate(rate: number): string {
  return `TSh ${rate.toLocaleString('en-TZ')}`
}

const selectClass =
  'h-12 w-full min-w-0 appearance-none rounded-xl border border-surface-border bg-surface-glass pr-9 pl-3.5 text-sm font-medium text-content-primary outline-none transition-all focus:border-brand-cyan/70 focus:ring-2 focus:ring-brand-cyan/25'

export function DiscoverySection() {
  const { t, language } = useI18n()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const shouldReduceMotion = useReducedMotion()

  const [serviceQuery, setServiceQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [selectedRegion, setSelectedRegion] = useState('')
  const [selectedDistrict, setSelectedDistrict] = useState('')
  const [nearby, setNearby] = useState<NearbyLocation | null>(null)
  const [locationState, setLocationState] = useState<LocationState>('idle')

  const districts = getRegionByName(selectedRegion)?.districts ?? []

  const requestLocation = () => {
    if (!('geolocation' in navigator)) {
      setLocationState('denied')
      return
    }
    setLocationState('locating')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const resolved = nearestTanzaniaLocation(position.coords.latitude, position.coords.longitude)
        if (resolved) {
          setNearby({
            region: resolved.region,
            district: resolved.district,
            lat: resolved.lat,
            lng: resolved.lng,
          })
        } else {
          setNearby(null)
        }
        setSelectedRegion('')
        setSelectedDistrict('')
        setLocationState('found')
      },
      () => {
        setNearby(null)
        setLocationState('denied')
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    )
  }

  const clearLocation = () => {
    setSelectedRegion('')
    setSelectedDistrict('')
    setNearby(null)
    setLocationState('idle')
  }

  const referencePoint = useMemo(() => {
    if (selectedRegion) {
      const district = selectedDistrict ? getDistrictByName(selectedRegion, selectedDistrict) : undefined
      if (district) return { lat: district.lat, lng: district.lng }
      const region = getRegionByName(selectedRegion)
      return region ? { lat: region.lat, lng: region.lng } : null
    }
    return nearby ? { lat: nearby.lat, lng: nearby.lng } : null
  }, [selectedDistrict, selectedRegion, nearby])

  const activeRegion = selectedRegion || nearby?.region || ''

  const results = useMemo(() => {
    const query = serviceQuery.trim().toLowerCase()
    return publicFundis
      .filter((fundi) => category === 'all' || fundi.category === category)
      .filter((fundi) => !activeRegion || fundi.region === activeRegion)
      .filter((fundi) => {
        if (!query) return true
        const haystack = `${fundi.name} ${fundi.tradeEn} ${fundi.tradeSw} ${fundi.category} ${fundi.region} ${fundi.district}`.toLowerCase()
        return haystack.includes(query)
      })
      .map((fundi) => ({
        ...fundi,
        distanceKm: referencePoint
          ? haversineKm(referencePoint.lat, referencePoint.lng, fundi.lat, fundi.lng)
          : fundi.fallbackKm,
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
  }, [activeRegion, category, referencePoint, serviceQuery])

  const locationMessage = useMemo(() => {
    if (locationState === 'locating') return t('landing.search.locating')
    if (locationState === 'denied') return t('landing.search.locationDenied')
    if (selectedRegion) {
      return selectedDistrict
        ? `${selectedDistrict}, ${selectedRegion}`
        : selectedRegion
    }
    if (locationState === 'found' && nearby) {
      return t('landing.search.locationFound', { district: nearby.district, region: nearby.region })
    }
    return null
  }, [locationState, nearby, selectedDistrict, selectedRegion, t])

  const gateToAuth = (fundiId: string) => {
    const params = new URLSearchParams({
      mode: 'login',
      fundiId,
      next: '/workspace',
    })
    navigate(`/auth?${params.toString()}`)
  }

  return (
    <>
      <section id="discover" className="mx-auto max-w-7xl scroll-mt-24 px-4 sm:px-6">
        <div className="glass-panel-strong relative z-20 -mt-4 rounded-3xl p-4 sm:-mt-6 sm:p-5">
          <form
            onSubmit={(event) => event.preventDefault()}
            className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.15fr_0.85fr_0.9fr_auto]"
          >
            <label className="flex min-w-0 flex-col gap-1.5">
              <span className="px-1 text-[11px] font-semibold uppercase tracking-wider text-content-secondary">
                {t('landing.search.serviceLabel')}
              </span>
              <span className="relative flex min-w-0 items-center">
                <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-brand-cyan" aria-hidden="true" />
                <input
                  type="search"
                  value={serviceQuery}
                  onChange={(event) => setServiceQuery(event.target.value)}
                  placeholder={t('landing.search.servicePlaceholder')}
                  className="h-12 w-full min-w-0 rounded-xl border border-surface-border bg-surface-glass pr-3 pl-10 text-sm text-content-primary outline-none transition-all placeholder:text-content-muted/70 focus:border-brand-cyan/70 focus:ring-2 focus:ring-brand-cyan/25"
                />
              </span>
            </label>

            <label className="flex min-w-0 flex-col gap-1.5">
              <span className="px-1 text-[11px] font-semibold uppercase tracking-wider text-content-secondary">
                {t('landing.search.regionLabel')}
              </span>
              <span className="relative flex min-w-0 items-center">
                <select
                  aria-label={t('landing.search.regionLabel')}
                  value={selectedRegion}
                  onChange={(event) => {
                    setSelectedRegion(event.target.value)
                    setSelectedDistrict('')
                    setNearby(null)
                    setLocationState(event.target.value ? 'found' : 'idle')
                  }}
                  className={selectClass}
                >
                  <option value="" className="bg-[rgb(var(--surface-elevated))] text-content-primary">
                    {t('landing.search.allRegions')}
                  </option>
                  {tanzaniaRegions.map((region) => (
                    <option
                      key={region.name}
                      value={region.name}
                      className="bg-[rgb(var(--surface-elevated))] text-content-primary"
                    >
                      {region.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-content-muted" aria-hidden="true" />
              </span>
            </label>

            <label className="flex min-w-0 flex-col gap-1.5">
              <span className="px-1 text-[11px] font-semibold uppercase tracking-wider text-content-secondary">
                {t('landing.search.districtLabel')}
              </span>
              <span className="relative flex min-w-0 items-center">
                <select
                  aria-label={t('landing.search.districtLabel')}
                  value={selectedDistrict}
                  disabled={!selectedRegion}
                  onChange={(event) => {
                    setSelectedDistrict(event.target.value)
                    setLocationState('found')
                  }}
                  className={cn(selectClass, 'disabled:cursor-not-allowed disabled:opacity-50')}
                >
                  <option value="" className="bg-[rgb(var(--surface-elevated))] text-content-primary">
                    {t('landing.search.allDistricts')}
                  </option>
                  {districts.map((district) => (
                    <option
                      key={district.name}
                      value={district.name}
                      className="bg-[rgb(var(--surface-elevated))] text-content-primary"
                    >
                      {district.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-content-muted" aria-hidden="true" />
              </span>
            </label>

            <div className="flex min-w-0 flex-col gap-1.5">
              <span className="hidden px-1 text-[11px] font-semibold uppercase tracking-wider text-content-secondary xl:block" aria-hidden="true">
                GPS
              </span>
              <button
                type="button"
                onClick={requestLocation}
                disabled={locationState === 'locating'}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-brand-cyan/45 bg-brand-blue/15 px-4 text-sm font-bold text-info transition-colors hover:bg-brand-blue/25 disabled:opacity-70"
              >
                {locationState === 'locating' ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                ) : (
                  <LocateFixed className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">
                  {locationState === 'locating' ? t('landing.search.locating') : t('landing.search.useLocation')}
                </span>
              </button>
            </div>
          </form>

          {locationMessage ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <p
                role="status"
                className={cn(
                  'inline-flex items-center gap-1.5 text-xs font-medium',
                  locationState === 'denied' ? 'text-warning' : 'text-success',
                )}
              >
                {locationState === 'denied' ? (
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {locationMessage}
              </p>
              <button
                type="button"
                onClick={clearLocation}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-content-muted transition-colors hover:text-brand-cyan"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                {t('landing.search.clearLocation')}
              </button>
            </div>
          ) : null}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-content-primary sm:text-3xl">{t('landing.categories.title')}</h2>
            <p className="mt-1 text-sm text-content-secondary">{t('landing.categories.subtitle')}</p>
          </div>
        </div>

        <div className="mt-6 flex gap-3 overflow-x-auto pb-2">
          {categories.map((item) => {
            const active = category === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(item.id)}
                aria-pressed={active}
                className={cn(
                  'group relative flex h-24 w-40 shrink-0 items-end overflow-hidden rounded-2xl border text-left transition-all sm:h-28 sm:w-48',
                  active
                    ? 'border-[#00C6FF] shadow-[0_0_0_1px_rgba(0,198,255,0.35)]'
                    : 'border-surface-border hover:border-brand-cyan/45',
                )}
              >
                <img
                  src={item.image}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#080B2B]/90 via-[#080B2B]/35 to-transparent" />
                <span className="relative z-10 p-3 text-sm font-bold text-white">{t(item.labelKey)}</span>
              </button>
            )
          })}
        </div>
      </section>

      <section id="nearby-fundis" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-content-primary sm:text-3xl">{t('landing.discover.title')}</h2>
            <p className="mt-1 text-sm text-content-secondary">{t('landing.discover.subtitle')}</p>
          </div>
          {activeRegion ? (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-400/30 bg-success-soft px-3 py-1 text-xs font-semibold text-success">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {selectedDistrict ? `${selectedDistrict}, ${selectedRegion}` : activeRegion}
            </span>
          ) : null}
        </div>

        {results.length === 0 ? (
          <p className="glass-panel mt-8 rounded-2xl p-8 text-center text-sm text-content-secondary">
            {t('landing.discover.noResults')}
          </p>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((fundi, index) => (
              <motion.article
                key={fundi.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ delay: shouldReduceMotion ? 0 : Math.min(index, 5) * 0.05, duration: 0.35 }}
                className="glass-panel group flex min-w-0 flex-col overflow-hidden rounded-3xl"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={fundi.image}
                    alt={fundi.name}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#080B2B]/70 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#080B2B]/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                    <BadgeCheck className="h-3.5 w-3.5 text-[#00C8F0]" aria-hidden="true" />
                    {t('landing.discover.verified')}
                  </span>
                  <span className="tabular-nums absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#080B2B]">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                    {fundi.rating.toFixed(1)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="truncate text-base font-bold text-content-primary">{fundi.name}</h3>
                  <p className="mt-0.5 truncate text-xs font-medium text-content-secondary">
                    {language === 'sw' ? fundi.tradeSw : fundi.tradeEn}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-content-muted">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-brand-cyan" aria-hidden="true" />
                      {t('landing.discover.kmAway', { km: fundi.distanceKm.toFixed(1) })}
                    </span>
                    <span className="tabular-nums font-bold text-content-primary">
                      {t('landing.discover.startingAt', { price: formatRate(fundi.startingRateTSh) })}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!isAuthenticated) {
                        gateToAuth(fundi.id)
                      } else {
                        navigate('/discover')
                      }
                    }}
                    title={isAuthenticated ? undefined : t('landing.discover.signInToContact')}
                    className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#080B2B] px-4 text-sm font-bold text-white transition-colors hover:bg-[#155EEF]"
                  >
                    {t('landing.discover.contact')}
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
