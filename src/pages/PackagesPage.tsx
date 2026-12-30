import React, { useState } from 'react'
import { CatalogPhotoCarousel } from '../components/CatalogPhotoCarousel'
import { PhotoGalleryModal } from '../components/PhotoGalleryModal'
import { catalogPhotoUrls } from '../data/catalogPhotos'
import { Currency, PackageCategory, PackageItem, RouteName, TravelSearch } from '../types/travel'
import { Icon } from '../components/Icon'
import { GoogleVerifiedBadge } from '../components/GoogleVerifiedBadge'
import {
  getPackageCategory,
  getPackageDurationChip,
  getPackageLowestPrice,
} from '../components/PackageCategoryCards'
import { formatPrice } from '../data/travelData'
import { useDynamicStore } from '../services/dataStore'
import { dateLabel } from '../components/TravelDatePicker'

interface PackagesPageProps {
  packages?: PackageItem[]
  search?: TravelSearch
  navigate: (route: RouteName) => void
  onBook: (title: string, price: number, packageId: string) => void
  saved: string[]
  onToggleSave: (id: string) => void
  currency: Currency
}

const CATEGORY_FILTERS: readonly ('All' | PackageCategory)[] = [
  'All',
  'Couple',
  'Family',
  'Bachelors',
  'Adventure',
]

export function PackagesPage({
  packages,
  search,
  navigate,
  onBook,
  saved,
  onToggleSave,
  currency,
}: PackagesPageProps) {
  const store = useDynamicStore()
  const catalog = packages ?? store.packages
  const [selectedCategory, setSelectedCategory] = useState<'All' | PackageCategory>('All')
  const [selectedDuration, setSelectedDuration] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState(search?.destination ?? '')
  const [galleryModal, setGalleryModal] = useState<{ title: string; photos: string[] } | null>(null)

  const filtered = catalog.filter((pkg) => {
    const pkgCategory = getPackageCategory(pkg)
    const matchesCategory =
      selectedCategory === 'All' || pkgCategory === selectedCategory
    const matchesDuration =
      selectedDuration === 'All'
        ? true
        : selectedDuration === 'short'
        ? pkg.daysCount <= 5
        : selectedDuration === 'medium'
        ? pkg.daysCount >= 6 && pkg.daysCount <= 7
        : pkg.daysCount >= 8

    const query = searchQuery.toLowerCase()
    const matchesSearch =
      !query ||
      pkg.title.toLowerCase().includes(query) ||
      pkg.place.toLowerCase().includes(query) ||
      pkg.state.toLowerCase().includes(query) ||
      (pkg.routeSummary?.toLowerCase().includes(query) ?? false)

    return matchesCategory && matchesDuration && matchesSearch
  })

  return (
    <main className="pb-24 pt-6 bg-white">
      {/* Header Banner */}
      <section className="shell-wide mb-12">
        <div className="bg-gradient-to-r from-[#420F1C] to-[#6B1D2F] rounded-3xl p-8 sm:p-14 text-white relative overflow-hidden shadow-xl">
          <div className="max-w-2xl relative z-10">
            <span className="text-[#E2BC6B] font-bold text-xs uppercase tracking-widest flex items-center gap-2 mb-3">
              <Icon name="flight" size={16} /> Handcrafted Tour Packages
            </span>
            <h1 className="text-3xl sm:text-5xl font-serif text-white font-normal mb-4">
              Explore India, exactly as it was meant to be seen.
            </h1>
            <p className="text-[#F3E7E3] text-sm sm:text-base leading-relaxed">
              Every itinerary includes handpicked verified stays, private air-conditioned vehicles, dedicated local guides, and 24/7 on-trip concierge assistance.
            </p>
          </div>
          <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-20 pointer-events-none flex items-center justify-center">
            <Icon name="compass" size={320} />
          </div>
        </div>
      </section>

      {/* Filter and Search Bar */}
      <section className="shell mb-10">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#E8E3DC] flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search Box */}
          <div className="w-full md:w-80 relative">
            <Icon name="search" size={18} className="absolute left-3.5 top-3 text-[#634B50]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search destination, route, or title..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8E3DC] bg-white text-[#231217] text-sm focus:outline-none focus:border-[#8C5E12]"
            />
          </div>

          {/* Category Filters (hide categories with 0 packages) */}
          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            {CATEGORY_FILTERS.filter(
              (cat) => cat === 'All' || catalog.some((pkg) => getPackageCategory(pkg) === cat),
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#6B1D2F] text-white shadow-xs'
                    : 'bg-[#F7F5F2] text-[#634B50] hover:bg-[#ECE7E0]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Duration Selector */}
          <div className="w-full md:w-auto flex items-center gap-2 text-xs font-semibold text-[#634B50]">
            <span>Duration:</span>
            <select
              aria-label="Package duration"
              value={selectedDuration}
              onChange={(e) => setSelectedDuration(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-[#E8E3DC] text-xs text-[#231217] focus:outline-none focus:border-[#8C5E12] bg-white font-medium"
            >
              <option value="All">All Durations</option>
              <option value="short">Short (3–5 Days)</option>
              <option value="medium">Medium (6–7 Days)</option>
              <option value="long">Extended (8+ Days)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Packages Grid */}
      <section className="shell">
        {search && (
          <p className="mb-4 text-sm text-[#634B50]">
            {search.adults} adults{search.children > 0 ? ` and ${search.children} children` : ''}
            {search.departure ? ` · ${dateLabel(search.departure)}` : ''}
            {' · Your specialist will confirm availability when you request a quote.'}
          </p>
        )}
        <div className="flex items-center justify-between mb-6">
          <p className="text-xs font-bold text-[#634B50] uppercase tracking-wider">
            Showing {filtered.length} curated {filtered.length === 1 ? 'journey' : 'journeys'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All')
              setSelectedDuration('All')
              setSearchQuery('')
            }}
            className="text-xs text-[#8C5E12] font-semibold hover:underline"
          >
            Reset Filters
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.length === 0 && <p role="status">No journeys match these filters.</p>}
          {filtered.map((pkg) => {
            const category = getPackageCategory(pkg)
            const durationChip = getPackageDurationChip(pkg)
            const { amount, perUnit } = getPackageLowestPrice(pkg)
            return (
              <article
                key={pkg.id}
                className="bg-white rounded-3xl overflow-hidden border border-[#E8E3DC] shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Package Image Carousel & Badges */}
                  <div className="relative h-64 overflow-hidden">
                    <CatalogPhotoCarousel
                      card
                      title={pkg.title}
                      cover={pkg.image}
                      gallery={pkg.gallery}
                      className="h-64"
                      frameClassName="h-64"
                      onViewAll={() => setGalleryModal({ title: pkg.title, photos: catalogPhotoUrls(pkg.image, pkg.gallery) })}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2A0912]/80 via-transparent to-[#2A0912]/25 pointer-events-none" />
                    <div className="absolute left-4 right-16 top-4 flex flex-wrap gap-2 pointer-events-none z-10">
                      <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[#420F1C] text-[11px] font-bold">
                        {durationChip} · {pkg.duration}
                      </span>
                      {pkg.discount && (
                        <span className="px-2.5 py-1 rounded-full bg-[#8C5E12] text-white text-[11px] font-bold">
                          {pkg.discount}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleSave(pkg.id)}
                      className={`absolute right-4 top-4 z-20 grid size-10 place-items-center rounded-full backdrop-blur-xs transition-colors ${
                        saved.includes(pkg.id)
                          ? 'bg-[#6B1D2F] text-white'
                          : 'bg-white/85 hover:bg-white text-[#231217]'
                      }`}
                      aria-label={`Save ${pkg.title}`}
                      aria-pressed={saved.includes(pkg.id)}
                    >
                      <Icon name="heart" size={17} className={saved.includes(pkg.id) ? 'fill-current' : ''} />
                    </button>
                    <div className="absolute bottom-11 left-4 right-4 text-white pointer-events-none z-10">
                      <span className="text-xs text-[#E2BC6B] font-semibold uppercase tracking-wider block">
                        {pkg.routeSummary || `${pkg.place} · ${pkg.state}`}
                      </span>
                      <h3 className="text-lg font-bold font-serif leading-snug">{pkg.title}</h3>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 space-y-4">
                    <p className="text-xs text-[#634B50] line-clamp-2 leading-relaxed">
                      {pkg.summary || pkg.overview}
                    </p>

                    <div className="space-y-1.5 pt-2 border-t border-[#E8E3DC]">
                      {pkg.highlights.slice(0, 2).map((h, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-[#231217]">
                          <Icon name="check" size={14} className="text-[#8C5E12] flex-none mt-0.5" />
                          <span className="line-clamp-1">{h}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E8E3DC]">
                      <GoogleVerifiedBadge
                        rating={pkg.googleRating}
                        reviewsCount={pkg.googleReviewsCount}
                        mapsUrl={pkg.googleMapsUrl}
                        size="sm"
                      />
                      <span className="bg-[#FBF6EE] text-[#6B1D2F] px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase tracking-wider">
                        {category}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Price & Action Footer */}
                <div className="p-6 pt-4 border-t border-[#E8E3DC] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-[#634B50] block uppercase font-bold">
                      From · {perUnit}
                    </span>
                    <div className="flex items-baseline gap-2">
                      <strong className="text-xl font-bold text-[#6B1D2F]">
                        {formatPrice(amount, currency)}
                      </strong>
                      {pkg.originalPrice && (
                        <span className="text-xs text-[#634B50] line-through">
                          {pkg.originalPrice}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`package/${pkg.id}` as RouteName)}
                      className="px-3.5 py-2 rounded-xl border border-[#6B1D2F] text-[#6B1D2F] hover:bg-[#6B1D2F] hover:text-white text-xs font-bold transition-all"
                    >
                      Itinerary
                    </button>
                    <button
                      type="button"
                      onClick={() => onBook(pkg.title, amount, pkg.id)}
                      className="px-4 py-2 rounded-xl bg-[#8C5E12] hover:bg-[#704A0D] text-white text-xs font-bold transition-all shadow-md shadow-[#8C5E12]/25"
                    >
                      Book
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>
      {galleryModal && (
        <PhotoGalleryModal
          title={galleryModal.title}
          photos={galleryModal.photos}
          onClose={() => setGalleryModal(null)}
        />
      )}
    </main>
  )
}
