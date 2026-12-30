import { RouteName } from '../types/travel'
import { Icon } from './Icon'
import { RoyalRoutesLogo } from './RoyalRoutesLogo'
import { DEFAULT_WHATSAPP_DIGITS, buildTelUrl, formatDisplayPhone } from '../utils/contactPhone'

interface FooterProps {
  navigate: (route: RouteName) => void
}

export function Footer({ navigate }: FooterProps) {
  const displayPhone = formatDisplayPhone(DEFAULT_WHATSAPP_DIGITS)

  return (
    <footer className="site-footer bg-[#2A0912] text-[#EDE0E3] pt-16 pb-12 border-t border-[#6B1D2F]">
      <div className="shell">
        <div className="bg-[#420F1C] rounded-3xl p-8 mb-16 border border-[#E2BC6B]/25 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-xl shadow-black/25">
          <div className="max-w-xl text-center lg:text-left">
            <h3 className="footer-newsletter-title text-[#FCF8F2] mb-2">
              Plan your journey with a travel specialist
            </h3>
            <p className="text-sm leading-relaxed text-[#EDE0E3]">
              Request a callback for bespoke help choosing an itinerary, heritage stay, or departure date.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('contact')}
            className="px-6 py-3 rounded-xl bg-[#E2BC6B] hover:bg-[#C99335] text-[#2A0912] font-bold text-sm flex items-center gap-2 shadow-md transition-colors"
          >
            Request a callback <Icon name="arrow" size={16} />
          </button>
        </div>

        {/* 5-Column Navigation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/12">
          {/* Col 1: Brand Info & Accreditation */}
          <div className="lg:col-span-2 space-y-4 pr-4">
            <button onClick={() => navigate('home')} aria-label="Royal Routes Kashmir home" className="flex items-center text-left group">
              <RoyalRoutesLogo size={42} showWordmark={true} light={true} />
            </button>
            <p className="text-sm text-[#EDE0E3]/85 leading-relaxed">
              Travel made genuinely regal and human. Curated departures, verified boutique properties, private chauffeur
              transfers, and 24/7 dedicated local concierge support across Kashmir and the Himalayas.
            </p>
            <div className="pt-2 text-xs text-[#F3E7E3] space-y-1.5">
              <p className="flex items-center gap-2">
                <Icon name="phone" size={14} className="text-[#E2BC6B]" />
                <span>
                  Mon–Sat · 9:00–20:00 IST:{' '}
                  <a href={buildTelUrl(DEFAULT_WHATSAPP_DIGITS)} className="font-semibold text-white hover:text-[#E2BC6B] transition-colors">
                    {displayPhone}
                  </a>
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Icon name="mail" size={14} className="text-[#E2BC6B]" />
                <a href="mailto:hello@royalrouteskashmir.com" className="hover:text-[#E2BC6B] transition-colors">
                  hello@royalrouteskashmir.com
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Icon name="pin" size={14} className="text-[#E2BC6B]" />
                <span>Residency Road, Srinagar, Jammu &amp; Kashmir</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <span className="text-[10px] uppercase tracking-wider bg-white/10 border border-[#E2BC6B]/25 px-2.5 py-1 rounded-md text-[#FCF8F2] font-bold">
                IATA Accredited
              </span>
              <span className="text-[10px] uppercase tracking-wider bg-white/10 border border-[#E2BC6B]/25 px-2.5 py-1 rounded-md text-[#FCF8F2] font-bold">
                Ministry of Tourism Certified
              </span>
            </div>
          </div>

          {/* Col 2: Discover */}
          <div className="space-y-3">
            <h4 className="footer-nav-heading text-[#FCF8F2]">Discover</h4>
            <ul className="footer-nav-links space-y-2">
              <li>
                <button onClick={() => navigate('packages')} className="hover:text-[#E2BC6B] transition-colors">
                  All Holiday Packages
                </button>
              </li>
              <li>
                <button onClick={() => navigate('stays')} className="hover:text-[#E2BC6B] transition-colors">
                  Boutique Stays &amp; Houseboats
                </button>
              </li>
              <li>
                <button onClick={() => navigate('road-trips')} className="hover:text-[#E2BC6B] transition-colors">
                  Scenic Road Expeditions
                </button>
              </li>
              <li>
                <button onClick={() => navigate('destination/manali')} className="hover:text-[#E2BC6B] transition-colors">
                  Manali &amp; Kullu Valley
                </button>
              </li>
              <li>
                <button onClick={() => navigate('destination/kasol')} className="hover:text-[#E2BC6B] transition-colors">
                  Kasol &amp; Parvati Valley
                </button>
              </li>
              <li>
                <button onClick={() => navigate('destination/shimla')} className="hover:text-[#E2BC6B] transition-colors">
                  Shimla &amp; Kufri Escapes
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Plan & Customize */}
          <div className="space-y-3">
            <h4 className="footer-nav-heading text-[#FCF8F2]">Plan &amp; design</h4>
            <ul className="footer-nav-links space-y-2">
              <li>
                <button onClick={() => navigate('destination/manali')} className="text-[#E2BC6B] font-semibold hover:text-white transition-colors">
                  ✦ Customize Your Escape
                </button>
              </li>
              <li>
                <button onClick={() => navigate('offers')} className="text-[#EED397] font-semibold hover:underline">
                  Royal Deals &amp; Vouchers
                </button>
              </li>
              <li>
                <button onClick={() => navigate('stories')} className="hover:text-[#E2BC6B] transition-colors">
                  The Travel Journal
                </button>
              </li>
              <li>
                <button onClick={() => navigate('manage-booking')} className="hover:text-[#E2BC6B] transition-colors">
                  Manage My Booking
                </button>
              </li>
              <li>
                <button onClick={() => navigate('contact')} className="hover:text-[#E2BC6B] transition-colors">
                  Connect With Concierge
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Support & Legal */}
          <div className="space-y-3">
            <h4 className="footer-nav-heading text-[#FCF8F2]">Company &amp; trust</h4>
            <ul className="footer-nav-links space-y-2">
              <li>
                <button onClick={() => navigate('about')} className="hover:text-[#E2BC6B] transition-colors">
                  About Royal Routes Kashmir
                </button>
              </li>
              <li>
                <button onClick={() => navigate('help')} className="hover:text-[#E2BC6B] transition-colors">
                  Help Centre &amp; FAQs
                </button>
              </li>
              <li>
                <button onClick={() => navigate('contact')} className="hover:text-[#E2BC6B] transition-colors">
                  Contact Us
                </button>
              </li>
              <li>
                <button onClick={() => navigate('terms')} className="hover:text-[#E2BC6B] transition-colors">
                  Booking Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button onClick={() => navigate('privacy')} className="hover:text-[#E2BC6B] transition-colors">
                  Privacy Policy &amp; Data Security
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Disclaimer */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#E4CFD4] gap-4">
          <p>© 2026 Royal Routes Kashmir. All rights reserved. GST &amp; Ministry of Tourism registered.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <button onClick={() => navigate('terms')} className="hover:text-[#E2BC6B] hover:underline">
              Terms &amp; Conditions
            </button>
            <button onClick={() => navigate('privacy')} className="hover:text-[#E2BC6B] hover:underline">
              Privacy Policy
            </button>
            <button onClick={() => navigate('help')} className="hover:text-[#E2BC6B] hover:underline">
              Refund Policies
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
