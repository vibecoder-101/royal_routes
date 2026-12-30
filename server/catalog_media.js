const allowedMediaTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'application/pdf',
])

export function registerCatalogMedia(app, pool) {
  app.get('/api/media/:id', async (req, res) => {
    const { id } = req.params
    if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) return res.sendStatus(404)

    try {
      const { rows } = await pool.query('SELECT content_type, content FROM catalog_images WHERE id = $1', [
        id,
      ])
      if (!rows.length || !allowedMediaTypes.has(rows[0].content_type)) return res.sendStatus(404)
      res.set('Cache-Control', 'public, max-age=31536000, immutable')
      res.set('X-Content-Type-Options', 'nosniff')
      if (rows[0].content_type === 'application/pdf') {
        res.set('Content-Disposition', 'inline')
      }
      res.type(rows[0].content_type).send(Buffer.from(rows[0].content))
    } catch (error) {
      if (error.code === '42P01') return res.sendStatus(404)
      console.error('Catalog image could not be loaded:', error)
      res.sendStatus(503)
    }
  })
}
