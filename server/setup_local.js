import { readFile } from 'node:fs/promises'
import { createServer } from 'vite'

if (process.env.DATABASE_URL || !['127.0.0.1', 'localhost'].includes(process.env.PGHOST) ||
    process.env.PGDATABASE !== 'royal_routes_kashmir_db') {
  throw new Error('Set PGHOST to loopback and PGDATABASE to royal_routes_kashmir_db in .env.development.local. Leave DATABASE_URL unset.')
}

const { pool } = await import('./db.js')
const { migrateStorefront } = await import('./migrate_storefront.js')

function normalizeCustomizationOptions(options) {
  if (!Array.isArray(options)) return []
  return options
    .filter((item) => item && typeof item === 'object' && item.id && item.name)
    .map((item) => ({
      id: String(item.id).trim(),
      name: String(item.name).trim(),
      ...(item.subtitle ? { subtitle: String(item.subtitle) } : {}),
      extraDays: Number(item.extraDays) || 0,
      extraNights: Number(item.extraNights) || 0,
      ...(item.priceDelta != null ? { priceDelta: Number(item.priceDelta) || 0 } : {}),
      highlights: Array.isArray(item.highlights) ? item.highlights.map(String) : [],
      ...(Array.isArray(item.allowedDurations) ? { allowedDurations: item.allowedDurations.map(String) } : {}),
      ...(item.image ? { image: String(item.image) } : {}),
      ...(Array.isArray(item.gallery) && item.gallery.length ? { gallery: item.gallery.map(String).filter(Boolean) } : {}),
      ...(item.googleMapsUrl ? { googleMapsUrl: String(item.googleMapsUrl) } : {}),
      ...(item.destinationSlug ? { destinationSlug: String(item.destinationSlug) } : {}),
    }))
}

async function seedTableOnce(client, section, entries, insertRow) {
  const completed = await client.query('SELECT 1 FROM local_catalog_setup WHERE section = $1', [section])
  if (completed.rowCount) return
  for (const entry of entries || []) {
    await insertRow(entry)
  }
  await client.query('INSERT INTO local_catalog_setup (section) VALUES ($1) ON CONFLICT DO NOTHING', [section])
}

let vite
try {
  await pool.query(await readFile(new URL('./schema.sql', import.meta.url), 'utf8'))
  await pool.query('CREATE TABLE IF NOT EXISTS local_catalog_setup (section text PRIMARY KEY)')
  await pool.query(`
    ALTER TABLE destinations
      ADD COLUMN IF NOT EXISTS video_url TEXT,
      ADD COLUMN IF NOT EXISTS poster_url TEXT;
    ALTER TABLE packages
      ADD COLUMN IF NOT EXISTS contact_name TEXT,
      ADD COLUMN IF NOT EXISTS contact_phone TEXT,
      ADD COLUMN IF NOT EXISTS customization_options JSONB DEFAULT '[]'::jsonb;
  `)
  const { rows: [storefront] } = await pool.query("SELECT to_regclass('public.homepage_specials') AS table_name")
  if (!storefront.table_name) await migrateStorefront()

  vite = await createServer({ configFile: false, server: { middlewareMode: true, watch: null }, appType: 'custom' })
  const catalog = await vite.ssrLoadModule('/src/data/travelData.ts')
  const { defaultStorefrontConfig } = await vite.ssrLoadModule('/src/services/dataStore.ts')

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    await seedTableOnce(client, 'destinations', catalog.nationalDestinations, (d) => {
      const slug = d.slug || d.city.toLowerCase().replace(/\s+/g, '-')
      const priceNum = Number(d.priceNum) || 0
      return client.query(
        `INSERT INTO destinations (
          slug, city, country, state, region, price, price_num, image, season, duration, tagline, video_url, poster_url, description,
          highlights, gallery, best_time_to_visit, ideal_for, is_trending, adventure_enabled, customization_options, display_order,
          google_rating, google_reviews_count, google_maps_url,
          nearest_airport, nearest_railway, recommended_stay_days, peak_season, avg_temp,
          permit_required, permit_details, clothing_advice, cultural_notes,
          must_try_food, key_attractions, network_coverage
        )
        VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14,
          $15, $16, $17, $18, $19, $20, $21, $22,
          $23, $24, $25,
          $26, $27, $28, $29, $30,
          $31, $32, $33, $34,
          $35, $36, $37
        )
        ON CONFLICT (slug) DO NOTHING`,
        [
          slug, d.city, d.country, d.state, d.region || '',
          d.price || `₹${priceNum.toLocaleString('en-IN')}`, priceNum, d.image, d.season || '',
          d.duration || '', d.tagline || '', d.videoUrl || '', d.posterUrl || '', d.description || '',
          JSON.stringify(d.highlights || []), JSON.stringify(d.gallery || []), d.bestTimeToVisit || '', d.idealFor || '',
          d.isTrending ?? true, Boolean(d.adventureEnabled), JSON.stringify(normalizeCustomizationOptions(d.customizationOptions)), d.displayOrder || 0,
          d.googleRating ?? null, d.googleReviewsCount ?? null, d.googleMapsUrl || null,
          d.nearestAirport || '', d.nearestRailway || '', d.recommendedStayDays || '',
          d.peakSeason || d.season || '', d.avgTemp || '',
          d.permitRequired ?? false, d.permitDetails || '', d.clothingAdvice || '', d.culturalNotes || '',
          JSON.stringify(d.mustTryFood || []), JSON.stringify(d.keyAttractions || []), d.networkCoverage || '',
        ],
      )
    })

    await seedTableOnce(client, 'packages', catalog.allPackages, (p) => {
      const id = p.id
      const slug = p.slug || id
      const daysCount = Number(p.daysCount) || 5
      const nightsCount = p.nightsCount != null ? Number(p.nightsCount) : Math.max(0, daysCount - 1)
      const priceNum = Number(p.priceNum) || 0
      const theme =
        p.theme ||
        (p.category === 'Couple'
          ? 'Honeymoon'
          : p.category === 'Family'
            ? 'Family'
            : p.category === 'Adventure'
              ? 'Adventure'
              : 'Scenic')
      const derivedTravellerGroup =
        p.travellerGroup ||
        (p.category === 'Couple'
          ? 'Couples'
          : p.category === 'Family'
            ? 'Families'
            : p.category === 'Bachelors'
              ? 'Friends & bachelors'
              : null)
      return client.query(
        `INSERT INTO packages (
          id, slug, title, place, state, duration, days_count, nights_count,
          category, destination_slug, traveller_group, route_summary, summary, brochure_pdf_url,
          pricing_tiers, things_to_carry, cancellation_policy,
          price, price_num, original_price, discount,
          rating, review_count, image, overview, highlights, inclusions, exclusions, itinerary,
          theme, featured, google_rating, google_reviews_count, google_maps_url, gallery,
          contact_name, contact_phone, customization_options
        )
        VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8,
          $9, $10, $11, $12, $13, $14,
          $15, $16, $17,
          $18, $19, $20, $21,
          $22, $23, $24, $25, $26, $27, $28, $29,
          $30, $31, $32, $33, $34, $35,
          $36, $37, $38
        )
        ON CONFLICT (id) DO NOTHING`,
        [
          id, slug, p.title, p.place, p.state, p.duration || `${daysCount}D/${nightsCount}N`, daysCount, nightsCount,
          p.category || null, p.destinationSlug || null, derivedTravellerGroup, p.routeSummary || null, p.summary || null, p.brochurePdfUrl || null,
          p.pricingTiers ? JSON.stringify(p.pricingTiers) : null, JSON.stringify(p.thingsToCarry || []), JSON.stringify(p.cancellationPolicy || []),
          p.price || `₹${priceNum.toLocaleString('en-IN')}`, priceNum, p.originalPrice || '', p.discount || '',
          p.rating ?? 0, p.reviewCount ?? 0, p.image, p.overview || p.summary || '',
          JSON.stringify(p.highlights || []), JSON.stringify(p.inclusions || []), JSON.stringify(p.exclusions || []), JSON.stringify(p.itinerary || []),
          theme, p.featured ?? false,
          p.googleRating ?? null, p.googleReviewsCount ?? null, p.googleMapsUrl || null, JSON.stringify(p.gallery || []),
          p.contactName || null, p.contactPhone || null, JSON.stringify(normalizeCustomizationOptions(p.customizationOptions)),
        ],
      )
    })

    await seedTableOnce(client, 'stays', catalog.hotelStays, (s) =>
      client.query(
        `INSERT INTO stays (
          id, city, state, type, name, price, price_num, rating, image, amenities, description,
          google_rating, google_reviews_count, google_maps_url
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        ON CONFLICT (id) DO NOTHING`,
        [
          s.id, s.city, s.state, s.type, s.name,
          s.price || `₹${s.priceNum?.toLocaleString('en-IN')}`, s.priceNum,
          s.rating ?? 0, s.image, JSON.stringify(s.amenities || []), s.description || '',
          s.googleRating ?? null, s.googleReviewsCount ?? null, s.googleMapsUrl || null,
        ],
      ),
    )

    await seedTableOnce(client, 'offers', catalog.offers, (o) =>
      client.query(
        `INSERT INTO offers (id, code, title, discount_text, tag, valid_till, description, min_booking, image)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (id) DO NOTHING`,
        [o.id, o.code, o.title, o.discountText, o.tag, o.validTill, o.description, o.minBooking, o.image],
      ),
    )

    await seedTableOnce(client, 'instagram_reels', catalog.instagramReels, (r) =>
      client.query(
        `INSERT INTO instagram_reels (id, title, place, customer_name, rating, review_quote, video_url, poster_url, instagram_url, duration, display_order, category)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         ON CONFLICT (id) DO NOTHING`,
        [r.id, r.title, r.place, r.customerName, Number(r.rating) || 5.0, r.reviewQuote, r.videoUrl, r.posterUrl, r.instagramUrl || '', r.duration || '0:45', Number(r.displayOrder) || 0, r.category || null],
      ),
    )

    const previousCover = '/src/assets/wayfare-social-himachal.webp'
    const publicCover = '/catalog-photos/wayfare-social-himachal.webp'
    await client.query('UPDATE destinations SET image = $1 WHERE image = $2', [publicCover, previousCover])
    await client.query('UPDATE destinations SET gallery = replace(gallery::text, $2, $1)::jsonb WHERE gallery ? $2', [publicCover, previousCover])
    await client.query('UPDATE stories SET image = $1 WHERE image = $2', [publicCover, previousCover])
    const storefrontSetup = await client.query("INSERT INTO local_catalog_setup (section) VALUES ('storefront') ON CONFLICT DO NOTHING RETURNING section")
    if (storefrontSetup.rowCount) {
      const board = defaultStorefrontConfig.boardFeature
      await client.query(
        'UPDATE homepage_board_feature SET partner_badge=$1, headline=$2, description=$3, image=$4, action_route=$5, action_label=$6 WHERE headline=$7 AND action_route=$8',
        [board.partnerBadge, board.headline, board.description, board.image, board.actionRoute, board.actionLabel, 'Hampi, beyond the monuments', 'destination/hampi'],
      )
      for (const special of defaultStorefrontConfig.specials) {
        await client.query(
          'UPDATE homepage_specials SET badge=$1, title=$2, description=$3, price_num=$4, image=$5, action_route=$6, action_label=$7 WHERE slot_index=$8 AND action_route IN ($9, $10, $11)',
          [special.badge, special.title, special.description, special.priceNum, special.image, special.actionRoute, special.actionLabel, special.slotIndex, 'destination/srinagar', 'destination/munnar', 'road-trips'],
        )
      }
      for (const key of ['hero', 'hero_video']) {
        const header = defaultStorefrontConfig.sectionHeaders[key]
        await client.query(
          'INSERT INTO homepage_section_headers (section_key,kicker,title,subtitle) VALUES ($1,$2,$3,$4) ON CONFLICT (section_key) DO NOTHING',
          [key, header.kicker, header.title, header.subtitle],
        )
      }
    }
    for (const trip of catalog.roadTrips) {
      await client.query(
        'INSERT INTO road_trips (id,name,route,days,distance,difficulty,image,highlights,description,stops) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO NOTHING',
        [trip.id, trip.name, trip.route, trip.days, trip.distance, trip.difficulty, trip.image,
          JSON.stringify(trip.highlights), trip.description, JSON.stringify(trip.stops)],
      )
    }
    for (const story of catalog.stories) {
      await client.query(
        'INSERT INTO stories (id,title,category,author,date,read_time,image,snippet,content) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING',
        [story.id, story.title, story.category, story.author, story.date, story.readTime, story.image, story.snippet, JSON.stringify(story.content)],
      )
    }
    for (const faq of catalog.faqs) {
      await client.query(
        'INSERT INTO faqs (question,answer,category) SELECT $1,$2,$3 WHERE NOT EXISTS (SELECT 1 FROM faqs WHERE question = $1)',
        [faq.question, faq.answer, faq.category],
      )
    }
    for (const review of catalog.reviews) {
      await client.query(
        'INSERT INTO reviews (id,quote,name,trip,rating,avatar) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO NOTHING',
        [review.id, review.quote, review.name, review.trip, review.rating, review.avatar],
      )
    }
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
  console.log('Local PostgreSQL schema and Royal Routes Kashmir catalog are ready.')
} finally {
  await vite?.close()
  await pool.end()
}
