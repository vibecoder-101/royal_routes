import React, { useState } from 'react'
import { RouteName } from '../types/travel'
import { Icon } from '../components/Icon'

interface LegalPageProps {
  initialTab?: 'terms' | 'privacy'
  navigate: (route: RouteName) => void
}

export function LegalPage({ initialTab = 'terms', navigate }: LegalPageProps) {
  const [tab, setTab] = useState<'terms' | 'privacy'>(initialTab)

  return (
    <main className="bg-white pb-24 pt-6">
      {/* Banner */}
      <section className="shell-wide mb-12">
        <div className="bg-[#420F1C] rounded-3xl p-8 sm:p-14 text-white relative overflow-hidden shadow-xl">
          <div className="max-w-2xl relative z-10 space-y-3">
            <span className="text-[#E2BC6B] font-bold text-xs uppercase tracking-widest flex items-center gap-2">
              <Icon name="shield" size={16} /> Legal & Compliance
            </span>
            <h1 className="text-3xl sm:text-5xl font-serif text-white font-normal">
              Trust, Transparency & Safety
            </h1>
            <p className="text-[#F3E7E3] text-sm leading-relaxed">
              Clear terms, traveler protection standards, cancellation timelines, and data privacy policies for Royal Routes Kashmir.
            </p>
          </div>
        </div>
      </section>

      {/* Tabs and Policy Content */}
      <section className="shell max-w-4xl mx-auto">
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-[#E8E3DC] shadow-sm space-y-8">
          <div className="flex rounded-2xl bg-[#F7F5F2] p-1.5 text-xs sm:text-sm font-bold max-w-md">
            <button
              onClick={() => setTab('terms')}
              className={`flex-1 py-2.5 rounded-xl transition-all ${
                tab === 'terms' ? 'bg-[#6B1D2F] text-white shadow-sm' : 'text-[#634B50]'
              }`}
            >
              Terms & Conditions
            </button>
            <button
              onClick={() => setTab('privacy')}
              className={`flex-1 py-2.5 rounded-xl transition-all ${
                tab === 'privacy' ? 'bg-[#6B1D2F] text-white shadow-sm' : 'text-[#634B50]'
              }`}
            >
              Privacy & Data Policy
            </button>
          </div>

          {tab === 'terms' ? (
            <div className="space-y-6 text-sm text-[#231217] leading-relaxed">
              <h2 className="text-2xl font-serif font-bold text-[#420F1C]">
                Booking Terms & Conditions
              </h2>
              <div className="space-y-4">
                <h4 className="font-bold text-[#231217] text-base">1. Booking & Confirmation</h4>
                <p>
                  All bookings are subject to availability of requested hotel categories and transport permits. A booking is considered confirmed upon receipt of the stipulated minimum 25% advance deposit and issuance of an official Royal Routes Kashmir booking voucher.
                </p>

                <h4 className="font-bold text-[#231217] text-base">2. Cancellation & Refund Schedule</h4>
                <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#634B50]">
                  <li>30+ days prior to departure: 100% refund of land package minus banking fees.</li>
                  <li>15–29 days prior: 75% refund of refundable hotel and transport portion.</li>
                  <li>7–14 days prior: 50% refund.</li>
                  <li>Under 7 days: Non-refundable, with free rescheduling subject to hotel policies.</li>
                </ul>

                <h4 className="font-bold text-[#231217] text-base">3. Force Majeure & Weather Conditions</h4>
                <p>
                  In the event of unforeseen natural occurrences, landslides, sudden pass closures in Ladakh/Sikkim, or government flight advisories, Royal Routes Kashmir will assist with alternative route planning and hotel adjustments.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6 text-sm text-[#231217] leading-relaxed">
              <h2 className="text-2xl font-serif font-bold text-[#420F1C]">
                Privacy Policy & Information Security
              </h2>
              <div className="space-y-4">
                <h4 className="font-bold text-[#231217] text-base">1. Information We Collect</h4>
                <p>
                  We collect essential travel coordinates including passenger names, passport/ID details required for protected area permits (e.g. Ladakh Khardung La, Sikkim Nathula), phone numbers for driver dispatch, and email addresses for itinerary confirmation.
                </p>

                <h4 className="font-bold text-[#231217] text-base">2. Data Security & Storage</h4>
                <p>
                  Royal Routes Kashmir never sells or shares your personal details with third-party advertisers. Your information is securely encrypted and used solely for hotel registrations, airline ticketing, and on-trip concierge communications.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
