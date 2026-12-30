import React from 'react'
import { RouteName } from '../types/travel'
import { Icon } from '../components/Icon'
import { useDynamicStore } from '../services/dataStore'

interface RoadTripsPageProps {
  navigate: (route: RouteName) => void
  onBook: (title: string, price: number) => void
}

export function RoadTripsPage({ navigate, onBook }: RoadTripsPageProps) {
  const store = useDynamicStore()
  return (
    <main className="bg-white pb-24 pt-6">
      {/* Hero Banner */}
      <section className="shell-wide mb-12">
        <div
          className="rounded-3xl p-8 sm:p-14 text-white relative overflow-hidden shadow-xl bg-cover bg-center"
          style={{
            backgroundImage: `linear-gradient(90deg, rgba(42,9,18,.88), rgba(66,15,28,.30)), url(https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1900&q=88)`,
          }}
        >
          <div className="max-w-2xl relative z-10">
            <span className="text-[#E2BC6B] font-bold text-xs uppercase tracking-widest flex items-center gap-2 mb-3">
              <Icon name="car" size={16} /> Take the Scenic Way
            </span>
            <h1 className="text-3xl sm:text-5xl font-serif text-white font-normal mb-4">
              The road is part of the journey.
            </h1>
            <p className="text-[#F3E7E3] text-sm sm:text-base leading-relaxed">
              Curated driving expeditions with private 4WD SUVs or chauffeur sedans, mapped pitstops, road-tested timings, and handpicked stays waiting at every day’s end.
            </p>
          </div>
        </div>
      </section>

      {/* Road Trips Grid */}
      <section className="shell space-y-10">
        <div className="section-heading">
          <div>
            <span className="kicker">Epic drives across India</span>
            <h2>Signature road expeditions</h2>
          </div>
          <button onClick={() => navigate('destination/manali')} className="section-link">
            Explore &amp; customize routes <Icon name="arrow" size={17} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {store.roadTrips.length === 0 && <p role="status">There are no road trips listed yet.</p>}
          {store.roadTrips.map((trip) => (
            <article
              key={trip.id}
              className="bg-white rounded-3xl overflow-hidden border border-[#E8E3DC] shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={trip.image}
                    alt={trip.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4 flex gap-2">
                    <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[#420F1C] text-[11px] font-bold">
                      {trip.days} · {trip.distance}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold text-white ${
                        trip.difficulty === 'Easy'
                          ? 'bg-[#1B7A43]'
                          : trip.difficulty === 'Moderate'
                          ? 'bg-[#8C5E12]'
                          : 'bg-[#9E2A2B]'
                      }`}
                    >
                      {trip.difficulty}
                    </span>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#8C5E12]">
                    {trip.route}
                  </span>
                  <h3 className="text-xl font-bold font-serif text-[#231217]">{trip.name}</h3>
                  <p className="text-xs text-[#634B50] leading-relaxed">{trip.description}</p>

                  <div className="space-y-1.5 pt-2 border-t border-[#E8E3DC]">
                    <span className="text-[10px] uppercase font-bold text-[#634B50] block tracking-wider">
                      Scenic Route Pitstops:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {trip.stops.map((stop, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-[#F7F5F2] text-[#231217] text-[10px] font-medium"
                        >
                          {stop} {i < trip.stops.length - 1 ? '→' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-3 border-t border-[#E8E3DC] mt-4">
                <button
                  onClick={() => onBook(`Road Trip: ${trip.name}`, 0)}
                  className="px-5 py-2.5 rounded-xl bg-[#8C5E12] hover:bg-[#704A0D] text-white text-xs font-bold transition-all shadow-md shadow-[#8C5E12]/25"
                >
                  Request a road trip quote
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
