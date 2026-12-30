import { useEffect, useRef, useState, type FormEvent } from 'react'
import { CatalogPhoto } from '../components/CatalogPhoto'
import { Icon } from '../components/Icon'
import { dateLabel, today } from '../components/TravelDatePicker'
import { formatPrice } from '../data/travelData'
import { dataStore } from '../services/dataStore'
import type { BookingSubmission, Currency, RouteName, TravelSearch } from '../types/travel'

export interface TripRequestIntent {
  entryId: string
  title: string
  price: number
  returnTo: RouteName
  priceUnit?: string
  image?: string
  detail?: string
  travelSearch?: TravelSearch
}

const accommodationOptions: { value: BookingSubmission['hotelType']; label: string; hint: string }[] = [
  { value: 'Flexible', label: 'Help me choose', hint: 'Best-value match for your dates' },
  { value: 'Standard', label: 'Comfort stays', hint: 'Clean 3-star & homestay picks' },
  { value: 'Deluxe', label: 'Boutique or heritage stays', hint: 'Scenic views & curated dining' },
  { value: 'Luxury 5-Star', label: 'Luxury stays', hint: '5-star resorts & private suites' },
]

const quickPreferenceNotes = [
  'Telugu-speaking tour captain',
  'Honeymoon room setup',
  'Pure veg meals',
  'Private cab throughout',
]

function GuestCount({ label, value, minimum, onChange }: {
  label: string
  value: number
  minimum: number
  onChange: (value: number) => void
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E8E3DC] bg-white px-4 py-3">
      <div>
        <span className="block text-sm font-semibold text-[#231217]">{label}</span>
        <span className="block text-[11px] text-[#634B50]">
          {label === 'Adults' ? 'Ages 12+' : 'Ages 2–11'}
        </span>
      </div>
      <div className="inline-flex items-center gap-2.5">
        <button
          type="button"
          aria-label={`Remove one from ${label.toLowerCase()}`}
          disabled={value === minimum}
          onClick={() => onChange(value - 1)}
          className="grid size-8 place-items-center rounded-full border border-[#D5CEC4] bg-white text-[#231217] transition-colors hover:border-[#6B1D2F] hover:bg-[#FBF6EE] disabled:opacity-35"
        >
          <Icon name="minus" size={14} />
        </button>
        <output aria-label={`${label} count`} aria-live="polite" className="min-w-6 text-center text-sm font-bold text-[#420F1C]">
          {value}
        </output>
        <button
          type="button"
          aria-label={`Add one to ${label.toLowerCase()}`}
          onClick={() => onChange(value + 1)}
          className="grid size-8 place-items-center rounded-full border border-[#D5CEC4] bg-white text-[#231217] transition-colors hover:border-[#6B1D2F] hover:bg-[#FBF6EE]"
        >
          <Icon name="plus" size={14} />
        </button>
      </div>
    </div>
  )
}

export function TripRequestPage({ request, currency, navigate, onTrack }: {
  request: TripRequestIntent | undefined
  currency: Currency
  navigate: (route: RouteName) => void
  onTrack: (reference: string) => void
}) {
  const [step, setStep] = useState(1)
  const [travelDate, setTravelDate] = useState(request?.travelSearch?.departure ?? '')
  const [adults, setAdults] = useState(request?.travelSearch?.adults ?? 2)
  const [children, setChildren] = useState(request?.travelSearch?.children ?? 0)
  const [hotelType, setHotelType] = useState<BookingSubmission['hotelType']>('Flexible')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [notes, setNotes] = useState('')
  const [offerCode, setOfferCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [reference, setReference] = useState<string | undefined>(() => window.history.state?.tripRequestReference)
  const heading = useRef<HTMLHeadingElement>(null)
  const stepHeading = useRef<HTMLHeadingElement>(null)
  const pending = useRef(false)
  const attempt = useRef<{ fingerprint: string; reference: string }>(undefined)

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [reference])

  const backRoute = request?.returnTo ?? 'packages'
  const hasRate = !!request?.price && request.price > 0
  const priceUnit = request?.priceUnit?.toLowerCase()
  const estimate = hasRate && request && children === 0
    ? /^per (person|travell?er|adult)$/.test(priceUnit ?? '') ? request.price * adults
      : priceUnit === 'per couple' && adults === 2 ? request.price : 0
    : 0
  const guests = `${adults} ${adults === 1 ? 'adult' : 'adults'}${children ? ` · ${children} ${children === 1 ? 'child' : 'children'}` : ''}`

  const goToStep = (next: number) => {
    setError('')
    setStep(next)
    requestAnimationFrame(() => {
      const title = stepHeading.current
      if (!title) return
      title.focus({ preventScroll: true })
      title.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    })
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!request || pending.current) return
    if (travelDate && travelDate < today()) {
      setStep(1)
      setError('Choose today or a future departure date.')
      return
    }
    if (step === 1) {
      goToStep(2)
      return
    }
    const digits = phone.replace(/\D/g, '').replace(/^00/, '')
    if (!name.trim() || digits.length < 8 || digits.length > 15) {
      setError('Enter your name and a phone number where we can reach you.')
      return
    }
    const details = {
      packageName: request.title,
      travelDate,
      adults,
      children,
      hotelType,
      customerName: name.trim(),
      customerPhone: phone.trim(),
      customerEmail: email.trim(),
      specialRequests: [notes.trim(), offerCode.trim() && `Offer code for review: ${offerCode.trim()}`].filter(Boolean).join('\n'),
      totalPrice: estimate,
    }
    const fingerprint = JSON.stringify(details)
    if (attempt.current?.fingerprint !== fingerprint) {
      attempt.current = { fingerprint, reference: `RRK-${crypto.randomUUID().slice(0, 13).replace('-', '').toUpperCase()}` }
    }
    const requestId = attempt.current.reference
    pending.current = true
    setBusy(true)
    setError('')
    try {
      const savedReference = await dataStore.addBooking({
        ...details,
        bookingId: requestId,
        submittedAt: new Date().toISOString(),
        status: 'Pending',
        paymentStatus: 'Unpaid',
      })
      if (window.location.hash === '#/trip-request' && window.history.state?.tripRequest?.entryId === request.entryId) {
        window.history.replaceState({ ...window.history.state, tripRequestReference: savedReference }, '')
        window.scrollTo({ top: 0, behavior: 'instant' })
      }
      setReference(savedReference)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'We could not send your request. Please try again.')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  if (reference) {
    return (
      <main className="min-h-[75vh] bg-white py-12 sm:py-16">
        <div className="shell max-w-2xl">
          <div className="rounded-[28px] border border-[#E8E3DC] bg-white p-6 sm:p-10 shadow-sm text-center space-y-6">
            <div className="mx-auto grid size-14 place-items-center rounded-full bg-[#FBF6EE] border border-[#E2BC6B] text-[#6B1D2F]">
              <Icon name="check" size={26} />
            </div>
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2BC6B] bg-[#FBF6EE] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#8C5E12]">
                Quote Request Confirmed
              </span>
              <h1 ref={heading} tabIndex={-1} className="font-serif text-3xl sm:text-4xl text-[#420F1C]">
                Request received
              </h1>
              <p className="text-sm text-[#634B50] max-w-md mx-auto">
                Our travel specialist will review availability and contact you with a personalised quote.
              </p>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-[#E8E3DC] bg-white p-4 text-left">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#634B50]">Request reference</dt>
                <dd className="quote-reference mt-0.5 font-mono text-base font-bold text-[#420F1C]">{reference}</dd>
              </div>
              {request && (
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#634B50]">Journey</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#231217]">{request.title}</dd>
                </div>
              )}
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#634B50]">Status</dt>
                <dd className="mt-0.5 text-sm font-semibold text-[#8C5E12]">Awaiting confirmation</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#634B50]">Payment</dt>
                <dd className="mt-0.5 text-sm font-semibold text-[#231217]">No payment taken</dd>
              </div>
            </dl>
            <p className="text-xs text-[#634B50]">
              Keep your reference. You can check the status using this reference and the phone number you submitted.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                className="inline-flex items-center gap-2 rounded-full bg-[#6B1D2F] px-6 py-3 text-sm font-semibold text-white hover:bg-[#420F1C] transition-colors"
                type="button"
                onClick={() => onTrack(reference)}
              >
                Track this request <Icon name="arrow" size={16} />
              </button>
              <button
                className="inline-flex items-center gap-2 rounded-full border border-[#D5CEC4] bg-white px-6 py-3 text-sm font-semibold text-[#231217] hover:bg-[#F7F5F2] transition-colors"
                type="button"
                onClick={() => navigate(backRoute)}
              >
                Back to your journey
              </button>
            </div>
          </div>
        </div>
      </main>
    )
  }

  if (!request) {
    return (
      <main className="min-h-[70vh] bg-white py-16">
        <div className="shell max-w-lg text-center space-y-5 rounded-[28px] border border-[#E8E3DC] bg-white p-8 shadow-sm">
          <h1 ref={heading} tabIndex={-1} className="font-serif text-3xl text-[#420F1C]">Choose a journey</h1>
          <p className="text-sm text-[#634B50]">Select a trip to start your private quote request.</p>
          <button
            className="inline-flex items-center gap-2 rounded-full bg-[#6B1D2F] px-6 py-3 text-sm font-semibold text-white hover:bg-[#420F1C]"
            type="button"
            onClick={() => navigate('packages')}
          >
            Browse holiday packages <Icon name="arrow" size={16} />
          </button>
        </div>
      </main>
    )
  }

  const selectedAccommodation = accommodationOptions.find((item) => item.value === hotelType)
  const addQuickNote = (chip: string) => {
    setNotes((prev) => {
      if (prev.toLowerCase().includes(chip.toLowerCase())) return prev
      return prev.trim() ? `${prev.trim()}, ${chip}` : chip
    })
  }

  return (
    <main className="min-h-[82vh] bg-white py-8 sm:py-12">
      <div className="shell max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#6B1D2F] hover:underline disabled:opacity-50"
            onClick={() => navigate(backRoute)}
            disabled={busy}
          >
            <Icon name="arrow" size={16} className="rotate-180" /> Back to your journey
          </button>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E2BC6B]/70 bg-[#FBF6EE] px-3.5 py-1.5 text-xs font-semibold text-[#8C5E12]">
            <Icon name="shield" size={14} className="text-[#8C5E12]" />
            Specialist reply within 30 mins · No payment required
          </span>
        </div>

        <header className="space-y-2 max-w-2xl">
          <h1 ref={heading} tabIndex={-1} className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-[#420F1C]">
            Request a private quote
          </h1>
          <p className="text-sm sm:text-base text-[#634B50] leading-relaxed">
            Tell us how you’d like to travel. A dedicated specialist will review availability and send a tailored quote for your group.
          </p>
        </header>

        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.9fr)]">
          <form className="rounded-[26px] border border-[#E8E3DC] bg-white p-5 sm:p-8 shadow-xs space-y-6" onSubmit={submit}>
            {/* Step progress bar */}
            <div className="space-y-3 border-b border-[#E8E3DC] pb-5">
              <ol className="grid grid-cols-2 gap-3" aria-label="Quote request progress">
                <li
                  aria-current={step === 1 ? 'step' : undefined}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                    step === 1
                      ? 'bg-[#FBF6EE] text-[#6B1D2F] border border-[#E2BC6B]'
                      : 'bg-[#FBF6EE]/70 text-[#6B1D2F]'
                  }`}
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#6B1D2F] text-white text-xs font-bold">
                    {step > 1 ? <Icon name="check" size={13} /> : '1'}
                  </span>
                  <span>Trip details</span>
                </li>
                <li
                  aria-current={step === 2 ? 'step' : undefined}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                    step === 2
                      ? 'bg-[#FBF6EE] text-[#6B1D2F] border border-[#E2BC6B]'
                      : 'bg-[#F7F5F2] text-[#634B50]'
                  }`}
                >
                  <span
                    className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                      step === 2 ? 'bg-[#6B1D2F] text-white' : 'bg-[#E5DACB] text-[#634B50]'
                    }`}
                  >
                    2
                  </span>
                  <span>Contact &amp; review</span>
                </li>
              </ol>
            </div>

            {step === 1 ? (
              <div className="space-y-6">
                <h2 ref={stepHeading} tabIndex={-1} className="font-serif text-2xl text-[#420F1C]">
                  Plan your departure
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-sm">
                    <span className="font-semibold text-[#231217]">
                      Preferred departure <small className="font-normal text-[#634B50]">Optional</small>
                    </span>
                    <input
                      type="date"
                      min={today()}
                      value={travelDate}
                      onChange={(event) => setTravelDate(event.target.value)}
                      className="w-full rounded-xl border border-[#D5CEC4] bg-white px-3.5 py-2.5 text-sm text-[#231217] outline-none focus:border-[#6B1D2F] focus:bg-white focus:ring-2 focus:ring-[#6B1D2F]/15"
                    />
                  </label>
                  <div className="rounded-xl border border-[#E2BC6B]/55 bg-[#FBF6EE] px-4 py-3 flex items-center gap-3">
                    <Icon name="compass" size={18} className="shrink-0 text-[#8C5E12]" />
                    <p className="text-xs leading-relaxed text-[#634B50]">
                      Not sure about exact dates? Leave departure blank and we’ll suggest the best weather window.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="block text-sm font-semibold text-[#231217]">Travellers</span>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <GuestCount label="Adults" value={adults} minimum={1} onChange={setAdults} />
                    <GuestCount label="Children" value={children} minimum={0} onChange={setChildren} />
                  </div>
                </div>

                <div className="space-y-2.5">
                  <span className="block text-sm font-semibold text-[#231217]">Accommodation preference</span>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {accommodationOptions.map((option) => {
                      const active = hotelType === option.value
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setHotelType(option.value)}
                          aria-pressed={active}
                          className={`rounded-2xl border p-3.5 text-left transition-all ${
                            active
                              ? 'border-[#6B1D2F] bg-[#FBF6EE] ring-2 ring-[#6B1D2F]/15'
                              : 'border-[#E8E3DC] bg-white hover:border-[#C99335]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#420F1C]">{option.label}</span>
                            {active && <Icon name="check" size={15} className="text-[#6B1D2F]" />}
                          </div>
                          <span className="mt-1 block text-xs text-[#634B50]">{option.hint}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <h2 ref={stepHeading} tabIndex={-1} className="font-serif text-2xl text-[#420F1C]">
                  How should we reach you?
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-sm">
                    <span className="font-semibold text-[#231217]">Full name</span>
                    <input
                      autoComplete="name"
                      required
                      maxLength={160}
                      placeholder="e.g. Karthik Reddy"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      className="w-full rounded-xl border border-[#D5CEC4] bg-white px-3.5 py-2.5 text-sm text-[#231217] outline-none focus:border-[#6B1D2F] focus:bg-white focus:ring-2 focus:ring-[#6B1D2F]/15"
                    />
                  </label>
                  <label className="grid gap-1.5 text-sm">
                    <span className="font-semibold text-[#231217]">Phone or WhatsApp</span>
                    <input
                      type="tel"
                      autoComplete="tel"
                      required
                      maxLength={45}
                      placeholder="e.g. +91 98765 43210"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      className="w-full rounded-xl border border-[#D5CEC4] bg-white px-3.5 py-2.5 text-sm text-[#231217] outline-none focus:border-[#6B1D2F] focus:bg-white focus:ring-2 focus:ring-[#6B1D2F]/15"
                    />
                  </label>
                  <label className="grid gap-1.5 text-sm">
                    <span className="font-semibold text-[#231217]">
                      Email <small className="font-normal text-[#634B50]">Optional</small>
                    </span>
                    <input
                      type="email"
                      autoComplete="email"
                      maxLength={200}
                      placeholder="you@example.com"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="w-full rounded-xl border border-[#D5CEC4] bg-white px-3.5 py-2.5 text-sm text-[#231217] outline-none focus:border-[#6B1D2F] focus:bg-white focus:ring-2 focus:ring-[#6B1D2F]/15"
                    />
                  </label>
                  <label className="grid gap-1.5 text-sm">
                    <span className="font-semibold text-[#231217]">
                      Offer code <small className="font-normal text-[#634B50]">Optional</small>
                    </span>
                    <input
                      maxLength={40}
                      placeholder="e.g. WINTER10"
                      value={offerCode}
                      onChange={(event) => setOfferCode(event.target.value)}
                      className="w-full rounded-xl border border-[#D5CEC4] bg-white px-3.5 py-2.5 text-sm text-[#231217] outline-none focus:border-[#6B1D2F] focus:bg-white focus:ring-2 focus:ring-[#6B1D2F]/15"
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="grid gap-1.5 text-sm">
                    <span className="font-semibold text-[#231217]">
                      Anything we should know? <small className="font-normal text-[#634B50]">Optional</small>
                    </span>
                    <textarea
                      rows={3}
                      maxLength={1200}
                      placeholder="Room preferences, dietary needs, or a special occasion"
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      className="w-full rounded-xl border border-[#D5CEC4] bg-white px-3.5 py-2.5 text-sm text-[#231217] outline-none focus:border-[#6B1D2F] focus:bg-white focus:ring-2 focus:ring-[#6B1D2F]/15 resize-y"
                    />
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-medium text-[#634B50] mr-1">Quick add:</span>
                    {quickPreferenceNotes.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => addQuickNote(chip)}
                        className="rounded-full border border-[#E8E3DC] bg-white px-2.5 py-1 text-[11px] font-medium text-[#231217] hover:border-[#6B1D2F] hover:bg-[#FBF6EE]"
                      >
                        + {chip}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {error && (
              <p className="rounded-xl border border-[#9E2A2B]/30 bg-[#9E2A2B]/10 px-4 py-2.5 text-sm font-medium text-[#9E2A2B]" role="alert">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E8E3DC]">
              {step === 2 ? (
                <button
                  className="inline-flex items-center gap-2 rounded-full border border-[#D5CEC4] bg-white px-5 py-3 text-sm font-semibold text-[#231217] hover:bg-[#F7F5F2] disabled:opacity-50"
                  type="button"
                  onClick={() => goToStep(1)}
                  disabled={busy}
                >
                  Edit trip details
                </button>
              ) : (
                <span className="text-xs text-[#634B50]">Step 1 of 2 · Takes under 30 seconds</span>
              )}
              <button
                className="inline-flex items-center gap-2 rounded-full bg-[#8C5E12] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#704A0D] transition-colors disabled:opacity-60"
                type="submit"
                disabled={busy}
              >
                {busy ? 'Sending request…' : step === 1 ? 'Continue to contact details' : 'Send quote request'}
                <Icon name="arrow" size={16} />
              </button>
            </div>
          </form>

          <aside className="rounded-[26px] border border-[#E8E3DC] bg-white overflow-hidden shadow-xs lg:sticky lg:top-24" aria-label="Trip summary">
            {request.image && (
              <div className="relative h-48 w-full overflow-hidden bg-[#420F1C]">
                <CatalogPhoto src={request.image} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2A0912]/80 via-[#2A0912]/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  {request.detail && (
                    <span className="inline-block rounded-full bg-white/20 backdrop-blur-sm px-2.5 py-0.5 text-[11px] font-semibold">
                      {request.detail}
                    </span>
                  )}
                  <h2 className="mt-1.5 font-serif text-2xl font-normal leading-tight">{request.title}</h2>
                </div>
              </div>
            )}

            <div className="p-5 sm:p-6 space-y-5">
              {!request.image && (
                <div>
                  {request.detail && <p className="text-xs font-semibold uppercase tracking-wider text-[#634B50]">{request.detail}</p>}
                  <h2 className="mt-1 font-serif text-2xl text-[#420F1C]">{request.title}</h2>
                </div>
              )}

              <dl className="divide-y divide-[#E5DACB] text-sm">
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-[#634B50]">Departure</dt>
                  <dd className="font-semibold text-[#231217]">{travelDate ? dateLabel(travelDate) : 'Flexible'}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-[#634B50]">Travellers</dt>
                  <dd className="font-semibold text-[#231217]">{guests}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-[#634B50]">Stay preference</dt>
                  <dd className="font-semibold text-[#231217]">{selectedAccommodation?.label}</dd>
                </div>
                {offerCode.trim() && (
                  <div className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="text-[#634B50]">Offer code</dt>
                    <dd className="font-mono font-bold text-[#8C5E12]">{offerCode.trim().toUpperCase()}</dd>
                  </div>
                )}
              </dl>

              {hasRate && (
                <div className="quote-pricing rounded-2xl border border-[#E2BC6B]/70 bg-[#FBF6EE] p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#420F1C]">
                      {estimate ? 'Starting estimate for your group' : request.priceUnit ? `Listed rate · ${request.priceUnit}` : 'Listed starting rate'}
                    </p>
                    <p className="text-[11px] text-[#634B50] mt-0.5">Final quote confirmed after review</p>
                  </div>
                  <strong className="text-xl font-bold text-[#6B1D2F] shrink-0">
                    {formatPrice(estimate || request.price, currency)}
                  </strong>
                </div>
              )}

              <div className="rounded-xl bg-white border border-[#E8E3DC] p-3.5 text-xs text-[#634B50] space-y-1.5">
                <p className="font-semibold text-[#231217] flex items-center gap-1.5">
                  <Icon name="check" size={14} className="text-[#6B1D2F]" />
                  Zero advance payment at this step
                </p>
                <p>Your specialist will confirm room availability, transfers, and final pricing before any payment is requested.</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
