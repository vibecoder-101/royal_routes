let specialsGallerySchemaReady
function ensureSpecialsGallerySchema(pool) {
  specialsGallerySchemaReady ??= pool
    .query(`ALTER TABLE homepage_specials ADD COLUMN IF NOT EXISTS gallery JSONB DEFAULT '[]'::jsonb`)
    .catch((err) => {
      specialsGallerySchemaReady = undefined
      throw err
    })
  return specialsGallerySchemaReady
}

export async function fetchStorefrontConfig(pool) {
  await ensureSpecialsGallerySchema(pool).catch(() => {})
  const [specialsRes, boardRes, pillarsRes, statsRes, headersRes] = await Promise.all([
    pool.query('SELECT * FROM homepage_specials ORDER BY slot_index ASC'),
    pool.query('SELECT * FROM homepage_board_feature LIMIT 1'),
    pool.query('SELECT * FROM homepage_brand_pillars ORDER BY display_order ASC'),
    pool.query('SELECT * FROM homepage_trust_stats LIMIT 1'),
    pool.query('SELECT * FROM homepage_section_headers'),
  ])

  const headersMap = {}
  for (const row of headersRes.rows) {
    const isOldHeroVideo =
      row.section_key === 'hero_video' &&
      row.kicker === '/Video/optimized/destination_kedarnath.mp4'
    headersMap[row.section_key] = {
      kicker: isOldHeroVideo ? '/Video/optimized/destination_himachal.mp4' : row.kicker,
      title: isOldHeroVideo ? '/Video/optimized/destination_himachal_poster.jpg' : row.title,
      subtitle: isOldHeroVideo ? 'Manali & Himalayan Valleys (1080p HD)' : row.subtitle,
    }
  }

  return {
    success: true,
    specials: specialsRes.rows.map((r) => ({
      id: r.id,
      slotIndex: r.slot_index,
      badge: r.badge,
      title: r.title,
      description: r.description,
      priceNum: r.price_num,
      image: r.image,
      gallery: Array.isArray(r.gallery) ? r.gallery : [],
      actionRoute: r.action_route,
      actionLabel: r.action_label,
    })),
    boardFeature: boardRes.rows[0]
      ? {
          id: boardRes.rows[0].id,
          kicker: boardRes.rows[0].kicker,
          sectionTitle: boardRes.rows[0].section_title,
          partnerBadge: boardRes.rows[0].partner_badge,
          headline: boardRes.rows[0].headline,
          description: boardRes.rows[0].description,
          image: boardRes.rows[0].image,
          actionRoute: boardRes.rows[0].action_route,
          actionLabel: boardRes.rows[0].action_label,
        }
      : null,
    brandPillars: pillarsRes.rows.map((r) => ({
      id: r.id,
      stepNumber: r.step_number,
      title: r.title,
      description: r.description,
      displayOrder: r.display_order,
      stageImage: r.stage_image,
    })),
    trustStats: statsRes.rows[0]
      ? {
          id: statsRes.rows[0].id,
          stat1Value: statsRes.rows[0].stat1_value,
          stat1Label: statsRes.rows[0].stat1_label,
          stat2Value: statsRes.rows[0].stat2_value,
          stat2Label: statsRes.rows[0].stat2_label,
          stat3Value: statsRes.rows[0].stat3_value,
          stat3Label: statsRes.rows[0].stat3_label,
          stat4Value: statsRes.rows[0].stat4_value,
          stat4Label: statsRes.rows[0].stat4_label,
        }
      : null,
    sectionHeaders: headersMap,
  }
}

export function registerStorefrontRoutes(app, pool) {
  // ========================================================
  // GET /api/storefront-config (Public Aggregated Payload)
  // ========================================================
  app.get('/api/storefront-config', async (req, res) => {
    try {
      res.json(await fetchStorefrontConfig(pool))
    } catch (err) {
      console.error('Error fetching storefront config:', err)
      res.status(500).json({ error: err.message })
    }
  })
}
