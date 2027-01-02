import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Clock3, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import { DemoDataBanner } from '@/components/domain/DemoDataBanner'
import { DomainIcon } from '@/components/domain/DomainIcon'
import { ServiceCard } from '@/components/domain/ServiceCard'
import { Badge, Button, EmptyState, Input, Select, SkeletonCard } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useI18n } from '@/context/I18nContext'
import { dataService } from '@/services/dataService'
import type { DiscoveryQuery } from '@/services/dataService'
import { serviceCategories } from '@/services/fixtures'
import { useSavedServices } from '@/services/favorites'
import { storage } from '@/services/storage'
import type { ServiceListing } from '@/types/domain'

const RECENT_KEY = 'recentSearches'
const SUGGESTIONS = ['Electrical', 'Plumbing', 'AC Repair', 'John Mwanga', 'Emergency']
const LOCATIONS = ['All locations', 'Kinondoni', 'Mikocheni', 'Msasani', 'Kariakoo', 'Ilala', 'Oysterbay', 'Ubungo', 'Temeke']

export function DiscoverPage() {
  const { t } = useI18n()
  const { token } = useAuth()
  const { toggle: toggleSaved, isSaved } = useSavedServices()

  const [query, setQuery] = useState('')
  const [activeSearch, setActiveSearch] = useState('')
  const [recent, setRecent] = useState<string[]>(() => storage.get<string[]>(RECENT_KEY, []))
  const [category, setCategory] = useState('all')
  const [location, setLocation] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [minRating, setMinRating] = useState('')
  const [availability, setAvailability] = useState('all')
  const [sort, setSort] = useState('relevance')
  const [showFilters, setShowFilters] = useState(false)

  const [services, setServices] = useState<ServiceListing[]>([])
  const [live, setLive] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    const params: DiscoveryQuery = {
      q: activeSearch,
      category: category === 'all' ? undefined : category,
      location: location || undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      minRating: minRating ? Number(minRating) : undefined,
      availability: availability === 'all' ? undefined : availability,
      sort,
    }
    dataService
      .getServices(params, token)
      .then((result) => {
        if (!active) return
        setServices(result.data)
        setLive(result.live)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [activeSearch, category, location, maxPrice, minRating, availability, sort, token])

  const filtered = useMemo(() => {
    let list = [...services]
    if (activeSearch) {
      const term = activeSearch.toLowerCase()
      list = list.filter(
        (service) =>
          service.title.toLowerCase().includes(term) ||
          service.description.toLowerCase().includes(term) ||
          service.categoryName.toLowerCase().includes(term) ||
          service.provider.name.toLowerCase().includes(term) ||
          service.provider.skills.some((skill) => skill.toLowerCase().includes(term)) ||
          service.tags.some((tag) => tag.toLowerCase().includes(term)) ||
          (term.includes('emergency') && service.emergencyAvailable),
      )
    }
    if (category !== 'all') list = list.filter((service) => service.categoryId === category)
    if (maxPrice) list = list.filter((service) => service.priceTSh <= Number(maxPrice))
    if (minRating) list = list.filter((service) => service.provider.rating >= Number(minRating))
    if (availability !== 'all') list = list.filter((service) => service.provider.availability === availability)
    if (location) {
      const term = location.toLowerCase()
      list = list.filter(
        (service) =>
          service.provider.location.toLowerCase().includes(term) ||
          service.provider.name.toLowerCase().includes(term),
      )
    }
    if (sort === 'rating') list.sort((a, b) => b.provider.rating - a.provider.rating)
    if (sort === 'priceAsc') list.sort((a, b) => a.priceTSh - b.priceTSh)
    if (sort === 'priceDesc') list.sort((a, b) => b.priceTSh - a.priceTSh)
    return list
  }, [services, activeSearch, category, maxPrice, minRating, availability, location, sort])

  const hasFilters = Boolean(category !== 'all' || location || maxPrice || minRating || availability !== 'all' || activeSearch)

  const runSearch = (term: string) => {
    const clean = term.trim()
    setActiveSearch(clean)
    if (clean) {
      const next = [clean, ...recent.filter((item) => item !== clean)].slice(0, 5)
      setRecent(next)
      storage.set(RECENT_KEY, next)
    }
  }

  const clearFilters = () => {
    setQuery('')
    setActiveSearch('')
    setCategory('all')
    setLocation('')
    setMaxPrice('')
    setMinRating('')
    setAvailability('all')
    setSort('relevance')
  }

  return (
    <section aria-labelledby="discover-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="discover-heading" className="text-3xl font-extrabold tracking-tight text-content-primary sm:text-4xl">
            {t('discover.title')}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-content-secondary">{t('discover.subtitle')}</p>
        </div>
        <Badge variant="brand" mono>
          {t('discover.resultsCount', { count: filtered.length })}
        </Badge>
      </div>

      <div className="mt-7">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault()
            runSearch(query)
          }}
          className="glass-panel-strong flex items-center gap-3 rounded-2xl px-4 py-2 focus-within:border-brand-cyan/60"
        >
          <Search className="h-5 w-5 shrink-0 text-brand-cyan" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('discover.searchPlaceholder')}
            aria-label={t('discover.searchPlaceholder')}
            className="h-11 flex-1 bg-transparent text-sm text-content-primary outline-none placeholder:text-content-muted"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                runSearch('')
              }}
              aria-label={t('common.close')}
              className="rounded-lg p-1.5 text-content-muted hover:text-content-primary"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
          <Button type="submit" size="sm">
            {t('common.search')}
          </Button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-content-muted">
            {t('discover.suggestions')}:
          </span>
          {SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => {
                setQuery(term)
                runSearch(term)
              }}
              className="rounded-full border border-surface-border bg-surface-glass px-3 py-1 text-xs text-content-secondary transition-colors hover:border-brand-cyan/50 hover:text-content-primary"
            >
              {term}
            </button>
          ))}
          {recent.length > 0 ? (
            <>
              <span className="ml-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-content-muted">
                <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                {t('discover.recentSearches')}:
              </span>
              {recent.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    setQuery(term)
                    runSearch(term)
                  }}
                  className="rounded-full border border-surface-border bg-surface-glass px-3 py-1 text-xs text-content-muted transition-colors hover:text-content-primary"
                >
                  {term}
                </button>
              ))}
            </>
          ) : null}
        </div>
      </div>

      <div className="mt-8 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label={t('discover.categories')}>
        <button
          type="button"
          role="tab"
          aria-selected={category === 'all'}
          onClick={() => setCategory('all')}
          className={`flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition-all ${
            category === 'all'
              ? 'border-brand-cyan/50 bg-brand-gradient text-white shadow-glow-cyan'
              : 'border-surface-border bg-surface-glass text-content-secondary hover:text-content-primary'
          }`}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {t('discover.allCategories')}
        </button>
        {serviceCategories.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={category === item.id}
            onClick={() => setCategory(item.id)}
            className={`flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition-all ${
              category === item.id
                ? 'border-brand-cyan/50 bg-brand-gradient text-white shadow-glow-cyan'
                : 'border-surface-border bg-surface-glass text-content-secondary hover:text-content-primary'
            }`}
          >
            <DomainIcon name={item.iconName} className="h-4 w-4" />
            {item.name}
            <span className="opacity-70">{item.count}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<SlidersHorizontal className="h-4 w-4" aria-hidden="true" />}
          onClick={() => setShowFilters((value) => !value)}
          aria-expanded={showFilters}
        >
          {t('discover.filters')}
        </Button>
        <div className="flex flex-wrap items-center gap-3">
          {hasFilters ? (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              {t('discover.clearFilters')}
            </Button>
          ) : null}
          <Select
            aria-label={t('discover.sortBy')}
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="h-9 w-48 py-0 text-xs"
            options={[
              { value: 'relevance', label: t('discover.sort.relevance') },
              { value: 'rating', label: t('discover.sort.rating') },
              { value: 'priceAsc', label: t('discover.sort.priceAsc') },
              { value: 'priceDesc', label: t('discover.sort.priceDesc') },
            ]}
          />
        </div>
      </div>

      <AnimatePresence>
        {showFilters ? (
          <div className="glass-panel mt-4 grid gap-4 rounded-3xl p-5 sm:grid-cols-2 lg:grid-cols-4">
            <Select
              label={t('discover.category')}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              options={[
                { value: 'all', label: t('discover.allCategories') },
                ...serviceCategories.map((item) => ({ value: item.id, label: item.name })),
              ]}
            />
            <Select
              label={t('discover.location')}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              options={LOCATIONS.map((item) => ({ value: item === 'All locations' ? '' : item, label: item }))}
            />
            <Input
              type="number"
              min={0}
              step={5000}
              label={t('discover.priceRange')}
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              placeholder="100000"
            />
            <div className="grid grid-cols-2 gap-3">
              <Select
                label={t('discover.rating')}
                value={minRating}
                onChange={(event) => setMinRating(event.target.value)}
                options={[
                  { value: '', label: 'Any' },
                  { value: '4', label: '4.0+' },
                  { value: '4.5', label: '4.5+' },
                  { value: '4.8', label: '4.8+' },
                ]}
              />
              <Select
                label={t('discover.availability')}
                value={availability}
                onChange={(event) => setAvailability(event.target.value)}
                options={[
                  { value: 'all', label: t('discover.availability.all') },
                  { value: 'AVAILABLE', label: t('discover.availability.available') },
                  { value: 'BUSY', label: t('discover.availability.busy') },
                ]}
              />
            </div>
          </div>
        ) : null}
      </AnimatePresence>

      <div className="mt-6">
        <DemoDataBanner live={live} />
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title={t('discover.noResults')}
          description={t('discover.noResultsDescription')}
          actionLabel={t('discover.clearFilters')}
          onAction={clearFilters}
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                saved={isSaved(service.id)}
                onToggleSave={toggleSaved}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  )
}
