import { useState, useEffect } from 'react'
import {
  DestinationCustomizationStop,
  DestinationItem,
  PackageCategory,
  PackageItem,
  StayItem,
  RoadTripItem,
  StoryItem,
  OfferItem,
  InstagramReelItem,
  ReviewItem,
  BookingSubmission,
  InquirySubmission,
} from '../types/travel'
import {
  nationalDestinations,
  allPackages,
  hotelStays,
  roadTrips,
  stories as defaultStories,
  offers as defaultOffers,
  heroSlides as defaultHeroSlides,
  instagramReels as defaultReels,
  reviews as defaultReviews,
} from '../data/travelData'

const EVENT_NAME = 'royal-routes-kashmir-store-updated'

export interface HeroSlideItem {
  image: string
  eyebrow: string
  title: string
  copy: string
  location: string
  actionRoute: string
}

export interface SpecialItem {
  id: string
  slotIndex: number
  badge: string
  title: string
  description: string
  priceNum?: number
  image: string
  gallery?: string[]
  actionRoute: string
  actionLabel: string
}

export interface BoardFeatureItem {
  id: string
  kicker: string
  sectionTitle: string
  partnerBadge: string
  headline: string
  description: string
  image: string
  actionRoute: string
  actionLabel: string
}

export interface BrandPillarItem {
  id: string
  stepNumber: string
  title: string
  description: string
  displayOrder: number
  stageImage?: string
}

export interface TrustStatsItem {
  id: string
  stat1Value: string
  stat1Label: string
  stat2Value: string
  stat2Label: string
  stat3Value: string
  stat3Label: string
  stat4Value: string
  stat4Label: string
}

export interface SectionHeaderItem {
  kicker?: string
  title: string
  subtitle?: string
}

export interface StorefrontConfig {
  specials: SpecialItem[]
  boardFeature: BoardFeatureItem | null
  brandPillars: BrandPillarItem[]
  trustStats: TrustStatsItem | null
  sectionHeaders: Record<string, SectionHeaderItem>
}

export const defaultStorefrontConfig: StorefrontConfig = {
  specials: [
    {
      id: 'special-1',
      slotIndex: 1,
      badge: 'ROMANTIC ESCAPES',
      title: 'Romantic Escapes',
      description: 'Handpicked destinations for two.',
      priceNum: 12999,
      image: '/catalog-photos/groups/couple.jpg',
      actionRoute: 'Romantic / Honeymoon',
      actionLabel: 'Customize Romantic Trip',
    },
    {
      id: 'special-2',
      slotIndex: 2,
      badge: 'FAMILY HOLIDAYS',
      title: 'Family Holidays',
      description: 'Comfort and memories for every age.',
      priceNum: 11999,
      image: '/catalog-photos/groups/Family_2.jpg',
      actionRoute: 'Family with Kids',
      actionLabel: 'Customize Family Trip',
    },
    {
      id: 'special-3',
      slotIndex: 3,
      badge: "BACHELORS' TRIPS",
      title: 'Bachelors’ Trips',
      description: 'Scenic escapes for friends.',
      priceNum: 6999,
      image: '/catalog-photos/groups/Friends_3.jpg',
      actionRoute: 'Friends & Bachelors Group',
      actionLabel: 'Customize Group Trip',
    },
    {
      id: 'special-4',
      slotIndex: 4,
      badge: 'ADVENTURE PICKS',
      title: 'Adventure Picks',
      description: 'Thrilling destinations and high passes.',
      priceNum: 9999,
      image: '/catalog-photos/tsomgo-lake.jpg',
      actionRoute: 'Adventure & Trekking',
      actionLabel: 'Customize Adventure Trip',
    },
  ],
  boardFeature: {
    id: 'main-board-feature',
    kicker: 'Selected with local experts',
    sectionTitle: 'Travel boards recommend',
    partnerBadge: 'Himachal Signature Circuit',
    headline: 'Manali, Kasol & Shimla — built around your pace',
    description: 'Start from any verified 3D/2N, 4D/3N, or 5D/4N route and add stops like Dharamshala, Dalhousie, Tosh, or Amritsar right on your itinerary.',
    image: '/catalog-photos/High_quality/Manali/2.avif',
    actionRoute: 'destination/manali',
    actionLabel: 'Explore Manali',
  },
  brandPillars: [
    {
      id: 'pillar-1',
      stepNumber: '01',
      title: 'Human expertise',
      description: 'Real travel designers who listen before they plan. No auto-generated templates.',
      displayOrder: 1,
      stageImage: '/Video/optimized/destination_himachal_poster.jpg',
    },
    {
      id: 'pillar-2',
      stepNumber: '02',
      title: 'Built around you',
      description: 'Your pace, preferences and non-negotiables come first.',
      displayOrder: 2,
      stageImage: '/catalog-photos/High_quality/Manali/9.avif',
    },
    {
      id: 'pillar-3',
      stepNumber: '03',
      title: 'Here when needed',
      description: 'Reliable 24/7 on-trip Telugu concierge support from first departure to your return home.',
      displayOrder: 3,
      stageImage: '/Video/optimized/destination_adventure_poster.jpg',
    },
    {
      id: 'pillar-4',
      stepNumber: '04',
      title: 'Clear and considered',
      description: 'Verified mountain properties and transparent tiered pricing with zero hidden fees.',
      displayOrder: 4,
      stageImage: '/Video/optimized/destination_kedarnath_poster.jpg',
    },
  ],
  trustStats: {
    id: 'main-trust-stats',
    stat1Value: '18',
    stat1Label: 'curated PDF packages',
    stat2Value: '3',
    stat2Label: 'Himachal hubs',
    stat3Value: '24k',
    stat3Label: 'journeys planned',
    stat4Value: '4.9',
    stat4Label: 'average traveller rating',
  },
  sectionHeaders: {
    hero: {
      kicker: 'Travel with a local touch',
      title: 'Royal Routes Kashmir',
      subtitle: 'Handcrafted journeys across India and beyond',
    },
    hero_video: {
      kicker: '/Video/optimized/destination_himachal.mp4',
      title: '/Video/optimized/destination_himachal_poster.jpg',
      subtitle: 'Manali & Himalayan Valleys (1080p HD)',
    },
    trending: {
      kicker: 'Himachal, thoughtfully planned',
      title: 'Trending destinations',
      subtitle: 'Explore Manali, Kasol, and Shimla—each backed by verified Couple, Family, and Bachelors itineraries.',
    },
    customization: {
      kicker: 'CURATED CUSTOMIZATION',
      title: 'We offer customization',
      subtitle: 'Royal Routes Kashmir offers curated, tailor-made journeys for couples, families, friends, and adventure seekers.',
    },
    packages: {
      kicker: 'Handcrafted itineraries',
      title: 'Holiday packages',
      subtitle: '',
    },
    recommended: {
      kicker: 'Top picks',
      title: 'Recommended packages',
      subtitle: '',
    },
    soul: {
      kicker: 'Made to linger',
      title: 'Journeys with a little more soul',
      subtitle: 'Signature Himachal departures celebrating scenic valleys, mountain stays, and local hospitality.',
    },
    board: {
      kicker: 'Selected with local experts',
      title: 'Travel boards recommend',
      subtitle: 'Curated Himachal circuits and customizable valley stops handpicked by our specialists.',
    },
    stays: {
      kicker: 'Stay somewhere memorable',
      title: 'Explore boutique hotel stays',
      subtitle: 'Cedar mountain resorts, Parvati riverside camps, and hillside retreats.',
    },
    pillars: {
      kicker: 'Why travel with Royal Routes Kashmir',
      title: 'Expertly planned. Genuinely personal.',
      subtitle: 'The craft behind each journey.',
    },
    stats: {
      kicker: 'The Royal Routes Kashmir difference',
      title: 'Why travellers return to us',
      subtitle: 'Trusted mountain travel design with 24/7 Telugu concierge care.',
    },
  },
}

export interface DynamicStoreState {
  destinations: DestinationItem[]
  packages: PackageItem[]
  destinationsLoaded: boolean
  packagesLoaded: boolean
  stays: StayItem[]
  roadTrips: RoadTripItem[]
  stories: StoryItem[]
  offers: OfferItem[]
  heroSlides: HeroSlideItem[]
  reels: InstagramReelItem[]
  reviews: ReviewItem[]
  storefront: StorefrontConfig
  addons: DestinationCustomizationStop[]
  isLoading: boolean
  isDatabaseConnected: boolean
  lastSyncedAt: string | null
}

const VALID_REEL_CATEGORIES = new Set<PackageCategory>(['Couple', 'Family', 'Bachelors', 'Adventure'])

function normalizeCustomizationStop(stop: DestinationCustomizationStop): DestinationCustomizationStop {
  return {
    id: String(stop.id || '').trim() || `stop-${Math.random().toString(36).slice(2, 8)}`,
    name: String(stop.name || '').trim(),
    subtitle: stop.subtitle ? String(stop.subtitle) : undefined,
    extraDays: Number(stop.extraDays) || 0,
    extraNights: Number(stop.extraNights) || 0,
    priceDelta: stop.priceDelta !== undefined && stop.priceDelta !== null ? Number(stop.priceDelta) : undefined,
    highlights: Array.isArray(stop.highlights) ? stop.highlights.map(String).filter(Boolean) : [],
    allowedDurations: Array.isArray(stop.allowedDurations) ? stop.allowedDurations.map(String).filter(Boolean) : undefined,
    image: stop.image ? String(stop.image) : undefined,
    gallery: Array.isArray(stop.gallery) ? stop.gallery.map(String).filter(Boolean) : undefined,
    googleMapsUrl: typeof stop.googleMapsUrl === 'string' && stop.googleMapsUrl.trim() ? stop.googleMapsUrl.trim() : undefined,
    destinationSlug: typeof stop.destinationSlug === 'string' && stop.destinationSlug.trim() ? stop.destinationSlug.trim() : undefined,
  }
}

function normalizeDestination(d: DestinationItem): DestinationItem {
  return {
    ...d,
    adventureEnabled: Boolean(d.adventureEnabled),
    highlights: Array.isArray(d.highlights) ? d.highlights : [],
    gallery: Array.isArray(d.gallery) ? d.gallery : [],
    mustTryFood: Array.isArray(d.mustTryFood) ? d.mustTryFood : [],
    keyAttractions: Array.isArray(d.keyAttractions) ? d.keyAttractions : [],
    customizationOptions: Array.isArray(d.customizationOptions)
      ? d.customizationOptions.map(normalizeCustomizationStop).filter((stop) => Boolean(stop.name))
      : [],
  }
}

function normalizeReel(r: InstagramReelItem): InstagramReelItem {
  const category = r.category && VALID_REEL_CATEGORIES.has(r.category) ? r.category : undefined
  return {
    ...r,
    category,
    rating: Number(r.rating) || 5,
    displayOrder: Number(r.displayOrder) || 0,
  }
}

function normalizePackage(p: PackageItem): PackageItem {
  const daysCount = Number(p.daysCount) || 1
  return {
    ...p,
    daysCount,
    nightsCount: p.nightsCount ?? Math.max(0, daysCount - 1),
    gallery: Array.isArray(p.gallery) ? p.gallery : [],
    highlights: Array.isArray(p.highlights) ? p.highlights : [],
    inclusions: Array.isArray(p.inclusions) ? p.inclusions : [],
    exclusions: Array.isArray(p.exclusions) ? p.exclusions : [],
    thingsToCarry: Array.isArray(p.thingsToCarry) ? p.thingsToCarry : [],
    cancellationPolicy: Array.isArray(p.cancellationPolicy) ? p.cancellationPolicy : [],
    itinerary: Array.isArray(p.itinerary) ? p.itinerary : [],
    customizationOptions: Array.isArray(p.customizationOptions)
      ? p.customizationOptions.map(normalizeCustomizationStop).filter((stop) => Boolean(stop.name))
      : undefined,
  }
}

const initialLocalState: DynamicStoreState = {
  destinations: nationalDestinations.map(normalizeDestination),
  packages: allPackages.map(normalizePackage),
  destinationsLoaded: true,
  packagesLoaded: true,
  stays: hotelStays,
  roadTrips: roadTrips,
  stories: defaultStories,
  offers: defaultOffers,
  heroSlides: defaultHeroSlides,
  reels: defaultReels.map(normalizeReel),
  reviews: defaultReviews,
  storefront: defaultStorefrontConfig,
  addons: [],
  isLoading: false,
  isDatabaseConnected: false,
  lastSyncedAt: null,
}

let currentStore: DynamicStoreState = { ...initialLocalState }
let catalogRequest = 0

function notifyListeners() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: currentStore }))
  }
}

async function fetchCatalogCollection<T>(path: string): Promise<T[] | null> {
  try {
    const response = await fetch(path)
    const data = response.ok ? await response.json() : null
    return Array.isArray(data) ? data : null
  } catch {
    return null
  }
}

// ========================================================
// PUBLIC STOREFRONT & CUSTOMER SUBMISSION API CLIENT
// ========================================================

export const dataStore = {
  getState: (): DynamicStoreState => currentStore,

  // ------------------------------------------------------
  // 1. PUBLIC CATALOG FETCH (Zero PII, falls back to local travelData)
  // ------------------------------------------------------
  fetchInitialData: async () => {
    const request = ++catalogRequest
    try {
      currentStore = { ...currentStore, isLoading: true }
      notifyListeners()

      // Prefer the consolidated /api/bootstrap endpoint (1 round-trip), falling back to individual endpoints if unavailable.
      let destinationsRes: DestinationItem[] | null = null
      let packagesRes: PackageItem[] | null = null
      let staysRes: StayItem[] | null = null
      let roadTripsRes: RoadTripItem[] | null = null
      let storiesRes: StoryItem[] | null = null
      let offersRes: OfferItem[] | null = null
      let heroSlidesRes: HeroSlideItem[] | null = null
      let reelsRes: InstagramReelItem[] | null = null
      let reviewsRes: ReviewItem[] | null = null
      let storefrontRes: StorefrontConfig | null = null
      let addonsRes: DestinationCustomizationStop[] | null = null
      let healthy = false

      const bootstrapRes = await fetch('/api/bootstrap', { cache: 'no-store' }).catch(() => null)
      if (bootstrapRes?.ok) {
        const payload = await bootstrapRes.json().catch(() => null)
        if (payload && typeof payload === 'object') {
          destinationsRes = Array.isArray(payload.destinations) ? payload.destinations : null
          packagesRes = Array.isArray(payload.packages) ? payload.packages : null
          staysRes = Array.isArray(payload.stays) ? payload.stays : null
          roadTripsRes = Array.isArray(payload.roadTrips) ? payload.roadTrips : null
          storiesRes = Array.isArray(payload.stories) ? payload.stories : null
          offersRes = Array.isArray(payload.offers) ? payload.offers : null
          heroSlidesRes = Array.isArray(payload.heroSlides) ? payload.heroSlides : null
          reelsRes = Array.isArray(payload.reels) ? payload.reels : null
          reviewsRes = Array.isArray(payload.reviews) ? payload.reviews : null
          storefrontRes = payload.storefront ?? null
          addonsRes = Array.isArray(payload.addons) ? payload.addons : null
          healthy = Boolean(payload.healthy)
        }
      } else {
        ;[
          destinationsRes,
          packagesRes,
          staysRes,
          roadTripsRes,
          storiesRes,
          offersRes,
          heroSlidesRes,
          reelsRes,
          reviewsRes,
          storefrontRes,
          addonsRes,
          healthy,
        ] = await Promise.all([
          fetchCatalogCollection<DestinationItem>('/api/destinations'),
          fetchCatalogCollection<PackageItem>('/api/packages'),
          fetchCatalogCollection<StayItem>('/api/stays'),
          fetchCatalogCollection<RoadTripItem>('/api/road-trips'),
          fetchCatalogCollection<StoryItem>('/api/stories'),
          fetchCatalogCollection<OfferItem>('/api/offers'),
          fetchCatalogCollection<HeroSlideItem>('/api/hero-slides'),
          fetchCatalogCollection<InstagramReelItem>('/api/reels'),
          fetchCatalogCollection<ReviewItem>('/api/reviews'),
          fetch('/api/storefront-config').then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetchCatalogCollection<DestinationCustomizationStop>('/api/addons'),
          fetch('/api/health', { cache: 'no-store' }).then((r) => r.ok).catch(() => false),
        ])
      }

      if (request !== catalogRequest) return currentStore
      const nextDestinations = destinationsRes ? destinationsRes.map(normalizeDestination) : currentStore.destinations
      const nextPackages = packagesRes ? packagesRes.map(normalizePackage) : currentStore.packages
      currentStore = {
        ...currentStore,
        destinations: nextDestinations,
        packages: nextPackages,
        destinationsLoaded: currentStore.destinationsLoaded || destinationsRes !== null,
        packagesLoaded: currentStore.packagesLoaded || packagesRes !== null,
        stays: staysRes ?? currentStore.stays,
        roadTrips: roadTripsRes ?? currentStore.roadTrips,
        stories: storiesRes ?? currentStore.stories,
        offers: offersRes ?? currentStore.offers,
        heroSlides: heroSlidesRes ?? currentStore.heroSlides,
        reels: reelsRes ? reelsRes.map(normalizeReel) : currentStore.reels,
        reviews: reviewsRes ?? currentStore.reviews,
        storefront: storefrontRes?.specials ? storefrontRes : currentStore.storefront,
        addons: addonsRes ? addonsRes.map(normalizeCustomizationStop).filter((s) => Boolean(s.name)) : currentStore.addons,
        isLoading: false,
        isDatabaseConnected: healthy,
        lastSyncedAt: new Date().toISOString(),
      }
      notifyListeners()
      return currentStore
    } catch (err) {
      if (request !== catalogRequest) return currentStore
      console.warn('Catalog API unavailable, serving local catalog data:', err)
      currentStore = {
        ...currentStore,
        isLoading: false,
        isDatabaseConnected: false,
      }
      notifyListeners()
      return currentStore
    }
  },

  // ------------------------------------------------------
  // 2. TRAVELER SELF-SERVICE PRIVACY-SAFE LOOKUP
  // ------------------------------------------------------
  lookupBooking: async (bookingId: string, phone: string) => {
    try {
      const res = await fetch('/api/bookings/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId, phone }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.message || 'No reservation matching these credentials was found.')
      }
      return data.booking
    } catch (err) {
      console.error('Booking lookup error:', err)
      throw err
    }
  },

  // ------------------------------------------------------
  // 3. PUBLIC SUBMISSIONS (Write-Only by Customers)
  // ------------------------------------------------------
  addBooking: async (booking: BookingSubmission) => {
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(booking),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || errData.message || 'We could not send your request. Please try again.')
      }
      const data = await res.json()
      if (typeof data?.bookingId !== 'string' || !data.bookingId) {
        throw new Error('We could not verify that your request was received. Please try again.')
      }
      return data.bookingId as string
    } catch (err) {
      console.error('Error submitting booking:', err)
      throw err
    }
  },

  addInquiry: async (
    inquiry: Omit<InquirySubmission, 'id' | 'status' | 'createdAt'> &
      Partial<Pick<InquirySubmission, 'id' | 'status' | 'createdAt'>>
  ) => {
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inquiry),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || errData.message || 'Failed to record inquiry')
      }
      const result = await res.json()
      if (typeof result.id !== 'string' || !result.id) {
        throw new Error('Your inquiry could not be verified. Please try again.')
      }
      return result.id as string
    } catch (err) {
      console.error('Error submitting inquiry:', err)
      throw err
    }
  },

  refresh: async () => {
    await dataStore.fetchInitialData()
    return currentStore
  },
}

// Initial public catalog load on script evaluation
if (typeof window !== 'undefined') {
  dataStore.fetchInitialData().catch((err) => {
    console.warn('Initial catalog fetch waiting for network or server boot:', err)
  })
}

// React Hook for live reactivity
export function useDynamicStore() {
  const [state, setState] = useState<DynamicStoreState>(currentStore)

  useEffect(() => {
    const listener = (e: Event) => {
      const customEvent = e as CustomEvent<DynamicStoreState>
      setState(customEvent.detail)
    }
    window.addEventListener(EVENT_NAME, listener)

    if (currentStore.destinations.length === 0 && !currentStore.isDatabaseConnected) {
      dataStore.fetchInitialData().catch(console.error)
    }

    return () => window.removeEventListener(EVENT_NAME, listener)
  }, [])

  return {
    ...state,
    ...dataStore,
  }
}
