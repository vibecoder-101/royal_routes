import React, { useState } from 'react'
import { Icon } from '../components/Icon'
import { buildTelUrl, buildWhatsAppUrl, formatDisplayPhone } from '../utils/contactPhone'
import { officeLocations } from '../data/travelData'
import { dataStore } from '../services/dataStore'

export function ContactPage() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState(officeLocations[0]?.city || 'Srinagar')
  const [message, setMessage] = useState('')
  const [reference, setReference] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const id = await dataStore.addInquiry({
        fullName: name, phone, email: '', preferredDestination: '', travelMonth: '',
        travelersCount: '', budgetPerPerson: '', tripType: 'Callback',
        sourcePage: 'contact', sourceTitle: city, notes: message,
      })
      setReference(id)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'We could not save your message. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="bg-white pb-24 pt-6">
      {/* Banner */}
      <section className="shell-wide mb-12">
        <div className="bg-[#420F1C] rounded-3xl p-8 sm:p-14 text-white relative overflow-hidden shadow-xl">
          <div className="max-w-2xl relative z-10">
            <span className="text-[#E2BC6B] font-bold text-xs uppercase tracking-widest flex items-center gap-2 mb-3">
              <Icon name="pin" size={16} /> Offices & Worldwide Support
            </span>
            <h1 className="text-3xl sm:text-5xl font-serif text-white font-normal mb-4">
              We’re here, wherever your journey leads.
            </h1>
            <p className="text-[#F3E7E3] text-sm sm:text-base leading-relaxed">
              Visit our branch offices, connect on WhatsApp for instant inquiries, or call our dedicated Royal Routes Kashmir travel concierge anytime.
            </p>
          </div>
        </div>
      </section>

      {/* Offices & Form Grid */}
      <section className="shell">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Left 2 Cols: 3 Physical Offices */}
          <div className="lg:col-span-2 space-y-6">
            <div className="section-heading">
              <div>
                <span className="kicker">Visit us in person</span>
                <h2>Our Stores & Branch Offices</h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {officeLocations.map((loc) => (
                <div
                  key={loc.city}
                  className="bg-white p-6 rounded-3xl border border-[#E8E3DC] shadow-sm space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <span className="w-8 h-8 rounded-lg bg-[#FBF6EE] text-[#8C5E12] flex items-center justify-center font-bold">
                      <Icon name="pin" size={18} />
                    </span>
                    <h3 className="font-bold text-base text-[#231217]">{loc.city}</h3>
                    <p className="text-xs text-[#634B50] leading-relaxed">{loc.address}</p>
                  </div>
                  <div className="pt-3 border-t border-[#E8E3DC] space-y-1.5 text-xs text-[#231217]">
                    <p className="font-bold text-[#6B1D2F]">📞 {loc.phone}</p>
                    <p className="text-[#634B50] text-[11px]">✉️ {loc.email}</p>
                    <p className="text-[#634B50] text-[10px]">⏰ {loc.hours}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Direct Concierge & WhatsApp Banner */}
            <div className="bg-[#6B1D2F] p-8 rounded-3xl text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
              <div className="space-y-1 text-center sm:text-left">
                <span className="text-[10px] uppercase font-bold text-[#E2BC6B] tracking-widest block">
                  Instant Support Hotline
                </span>
                <h4 className="text-xl font-bold font-serif">
                  <a href={buildTelUrl()} className="hover:underline">
                    Call Concierge: {formatDisplayPhone()}
                  </a>
                </h4>
                <p className="text-xs text-[#F3E7E3]">Available Monday to Saturday, 9:00 AM to 8:00 PM IST</p>
              </div>
              <a
                href={buildWhatsAppUrl(undefined, 'Hello Royal Routes Kashmir')}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3 rounded-full bg-[#1B7A43] hover:bg-[#145E33] text-white font-bold text-xs flex items-center gap-2 shadow-lg flex-none"
              >
                <Icon name="whatsapp" size={16} />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right Form: Inquire / Send Message */}
          <div>
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E3DC] shadow-xl space-y-5 sticky top-[calc(var(--site-nav-height)+1.5rem)]">
              {reference ? (
                <div role="status" className="text-center py-8 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#FBF6EE] text-[#6B1D2F] flex items-center justify-center mx-auto">
                    <Icon name="check" size={24} />
                  </div>
                  <h4 className="font-bold text-lg text-[#231217]">Message Received!</h4>
                  <p className="text-xs text-[#634B50]">
                    Reference {reference}. The {city} team will review your callback request.
                  </p>
                  <button
                    onClick={() => { setReference(''); setMessage('') }}
                    className="mt-4 px-5 py-2 rounded-xl bg-[#6B1D2F] hover:bg-[#420F1C] text-white text-xs font-bold"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <span className="text-[10px] uppercase font-bold text-[#8C5E12] tracking-widest block">
                    Fast Callback Service
                  </span>
                  <h3 className="font-serif font-bold text-xl text-[#231217]">Send Us a Message</h3>

                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-bold uppercase text-[#634B50] mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      id="contact-name"
                      autoComplete="name"
                      maxLength={120}
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ananya Roy"
                      className="w-full px-3 py-2 rounded-xl border border-[#E8E3DC] bg-white text-sm text-[#231217] focus:outline-none focus:border-[#8C5E12]"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-phone" className="block text-xs font-bold uppercase text-[#634B50] mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      id="contact-phone"
                      autoComplete="tel"
                      maxLength={45}
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 rounded-xl border border-[#E8E3DC] bg-white text-sm text-[#231217] focus:outline-none focus:border-[#8C5E12]"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-branch" className="block text-xs font-bold uppercase text-[#634B50] mb-1">
                      Nearest Branch
                    </label>
                    <select
                      id="contact-branch"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E8E3DC] bg-white text-sm text-[#231217] focus:outline-none focus:border-[#8C5E12]"
                    >
                      {officeLocations.map((loc) => (
                        <option key={loc.city} value={loc.city}>{loc.city}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-bold uppercase text-[#634B50] mb-1">
                      What can we help you with?
                    </label>
                    <textarea
                      id="contact-message"
                      rows={3}
                      maxLength={1200}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your upcoming trip dates, destinations, or questions..."
                      className="w-full px-3 py-2 rounded-xl border border-[#E8E3DC] bg-white text-sm text-[#231217] focus:outline-none focus:border-[#8C5E12]"
                    />
                  </div>

                  {error && <p role="alert" className="text-sm text-[#9E2A2B]">{error}</p>}
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-3 rounded-xl bg-[#8C5E12] hover:bg-[#704A0D] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-[#8C5E12]/25 transition-all"
                  >
                    <span>{busy ? 'Saving request…' : 'Request Callback'}</span>
                    <Icon name="arrow" size={15} />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
