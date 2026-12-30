import React, { useState } from 'react'
import { CatalogPhoto } from '../components/CatalogPhoto'
import { Currency, RouteName, StayItem } from '../types/travel'
import { Icon } from '../components/Icon'
import { GoogleVerifiedBadge } from '../components/GoogleVerifiedBadge'
import { formatPrice, stayTypes } from '../data/travelData'
import { useDynamicStore } from '../services/dataStore'

interface StaysPageProps {
  navigate: (route: RouteName) => void
  onBook: (title: string, price: number) => void
  currency: Currency
}

export function StaysPage({ navigate, onBook, currency }: StaysPageProps) {
  const store = useDynamicStore()
  const [selectedType, setSelectedType] = useState('All')
  const [searchCity, setSearchCity] = useState('')

  const types = ['All', ...stayTypes]

  const filtered = store.stays.filter((stay) => {
    const matchesType = selectedType === 'All' || stay.type === selectedType
    const matchesCity =
      stay.city.toLowerCase().includes(searchCity.toLowerCase()) ||
      stay.name.toLowerCase().includes(searchCity.toLowerCase())
    return matchesType && matchesCity
  })

  return (
    <main className="bg-white pb-24 pt-6">
      {/* Hero Banner */}
      <section className="shell-wide mb-12">
        <div
          className="rounded-3xl p-8 sm:p-14 text-white relative overflow-hidden shadow-xl bg-cover bg-center"
          style={{
            backgroundImage: `linear-gradient(90deg, rgba(42,9,18,.88), rgba(66,15,28,.30)), url(https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1900&q=88)`,
          }}
        >
          <div className="max-w-2xl relative z-10">
            <span className="text-[#E2BC6B] font-bold text-xs uppercase tracking-widest flex items-center gap-2 mb-3">
              <Icon name="bed" size={16} /> More Than a Place to Sleep
            </span>
            <h1 className="text-3xl sm:text-5xl font-serif text-white font-normal mb-4">
              Stay somewhere truly memorable.
            </h1>
            <p className="text-[#F3E7E3] text-sm sm:text-base leading-relaxed">
              Characterful heritage palaces, restorative tea country bungalows, floating cedar houseboats, and ocean-facing retreats handpicked for how they make you feel.
            </p>
          </div>
        </div>
      </section>

      {/* Filter and Search Bar */}
      <section className="shell mb-10">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#E8E3DC] flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="w-full md:w-80 relative">
            <Icon name="search" size={18} className="absolute left-3.5 top-3 text-[#634B50]" />
            <input
              type="text"
              value={searchCity}
              onChange={(e) => setSearchCity(e.target.value)}
              placeholder="Search by city or property name..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8E3DC] bg-white text-[#231217] text-sm focus:outline-none focus:border-[#8C5E12]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            {types.map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  selectedType === type
                    ? 'bg-[#6B1D2F] text-white shadow-xs'
                    : 'bg-[#F7F5F2] text-[#634B50] hover:bg-[#ECE7E0]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Stays Grid */}
      <section className="shell">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.length === 0 && <p role="status">No stays match these filters.</p>}
          {filtered.map((stay) => (
            <article
              key={stay.id}
              className="bg-white rounded-3xl overflow-hidden border border-[#E8E3DC] shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-60 overflow-hidden">
                  <CatalogPhoto
                    src={stay.image}
                    alt={stay.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2A0912]/80 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[#420F1C] text-[11px] font-bold">
                    {stay.type}
                  </div>
                  <div className="absolute top-4 right-4">
                    <GoogleVerifiedBadge
                      rating={stay.googleRating}
                      reviewsCount={stay.googleReviewsCount}
                      mapsUrl={stay.googleMapsUrl}
                      size="sm"
                    />
                  </div>
                  <div className="absolute bottom-4 left-4 text-white">
                    <span className="text-xs text-[#E2BC6B] font-semibold uppercase tracking-wider block">
                      {stay.city}, {stay.state}
                    </span>
                    <h3 className="text-base font-bold font-serif leading-snug drop-shadow-md">
                      {stay.name}
                    </h3>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <p className="whitespace-pre-line text-xs leading-relaxed text-[#634B50]">{stay.description}</p>
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#E8E3DC]">
                    {stay.amenities.map((am) => (
                      <span
                        key={am}
                        className="px-2.5 py-1 rounded-md bg-[#FBF6EE] border border-[#E8E3DC] text-[#634B50] text-[10px] font-medium"
                      >
                        {am}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 pt-4 border-t border-[#E8E3DC] flex items-center justify-between mt-4">
                <div>
                  <span className="text-[10px] text-[#634B50] block uppercase font-bold">Nightly rate from</span>
                  <strong className="text-xl font-bold text-[#6B1D2F]">
                    {formatPrice(stay.priceNum, currency)}
                  </strong>
                </div>
                <button
                  onClick={() => onBook(`Stay at ${stay.name} (${stay.city})`, stay.priceNum)}
                  className="px-5 py-2.5 rounded-xl bg-[#8C5E12] hover:bg-[#704A0D] text-white text-xs font-bold transition-all shadow-md shadow-[#8C5E12]/25"
                >
                  Reserve Stay
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
