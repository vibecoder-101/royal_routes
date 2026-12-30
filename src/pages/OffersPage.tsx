import React from 'react'
import { RouteName } from '../types/travel'
import { Icon } from '../components/Icon'
import { useDynamicStore } from '../services/dataStore'
import { dateLabel } from '../components/TravelDatePicker'

interface OffersPageProps {
  navigate: (route: RouteName) => void
  onToast: (msg: string) => void
  onBook: (title: string, price: number) => void
}

export function OffersPage({ navigate, onToast, onBook }: OffersPageProps) {
  const store = useDynamicStore()
  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      onToast('Offer code copied. Include it with your quote request.')
    } catch {
      onToast('Copy the offer code shown on the card.')
    }
  }

  return (
    <main className="bg-white pb-24 pt-6">
      {/* Hero Banner */}
      <section className="shell-wide mb-12">
        <div className="bg-gradient-to-r from-[#420F1C] to-[#6B1D2F] rounded-3xl p-8 sm:p-14 text-white relative overflow-hidden shadow-xl">
          <div className="max-w-2xl relative z-10">
            <span className="text-[#E2BC6B] font-bold text-xs uppercase tracking-widest flex items-center gap-2 mb-3">
              <Icon name="tag" size={16} /> Exclusive Specials & Vouchers
            </span>
            <h1 className="text-3xl sm:text-5xl font-serif text-white font-normal mb-4">
              Royal Deals on Handcrafted Holidays
            </h1>
            <p className="text-[#F3E7E3] text-sm sm:text-base leading-relaxed">
              Unlock verified savings on early-bird summer departures, romantic honeymoon packages, and family escapes. All deals include private transfers and certified boutique stays.
            </p>
          </div>
        </div>
      </section>

      {/* Offers Grid */}
      <section className="shell">
        {store.offers.length === 0 && <p role="status">There are no current offers.</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {store.offers.map((offer) => (
            <article
              key={offer.id}
              className="bg-white rounded-3xl overflow-hidden border border-[#E8E3DC] shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={offer.image}
                    alt={offer.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#8C5E12] text-white text-[11px] font-bold shadow-md">
                    {offer.discountText}
                  </div>
                  <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[#420F1C] text-[10px] font-bold">
                    {offer.tag}
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B1D2F] block">
                    {offer.expiresOn ? 'Valid through ' + dateLabel(offer.expiresOn) : offer.validTill}
                  </span>
                  <h3 className="text-xl font-bold font-serif text-[#231217] leading-snug">
                    {offer.title}
                  </h3>
                  <p className="text-xs text-[#634B50] leading-relaxed">{offer.description}</p>
                  <p className="text-[11px] text-[#634B50] font-semibold">{offer.minBooking}</p>

                  {/* Voucher Box */}
                  <div className="p-3 bg-[#FBF6EE] border border-dashed border-[#C99335] rounded-2xl flex items-center justify-between">
                    <div>
                      <span className="text-[9px] uppercase font-bold text-[#634B50] block">Voucher Code</span>
                      <strong className="text-sm font-mono text-[#6B1D2F]">{offer.code}</strong>
                    </div>
                    <button
                      onClick={() => handleCopy(offer.code)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-[#E8E3DC] text-xs font-bold text-[#8C5E12] hover:bg-[#8C5E12] hover:text-white transition-all shadow-xs"
                    >
                      Copy Code
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-4 border-t border-[#E8E3DC] flex items-center justify-between mt-4">
                <button
                  onClick={() => navigate('packages')}
                  className="text-xs font-bold text-[#634B50] hover:text-[#6B1D2F]"
                >
                  Browse holiday packages
                </button>
                <button
                  onClick={() => onBook(`Offer: ${offer.title} (${offer.code})`, 0)}
                  className="px-5 py-2.5 rounded-xl bg-[#8C5E12] hover:bg-[#704A0D] text-white text-xs font-bold transition-all shadow-md shadow-[#8C5E12]/25"
                >
                  Request offer quote
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
