import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

const chunkSize = 3 * 1024 * 1024
const validId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i
const types = ['video/mp4', 'video/webm']

export function registerReelMedia(app, pool) {
  app.param('reelVideoId', (req, res, next, id) => (validId.test(id) ? next() : res.sendStatus(404)))

  app.get('/api/reel-videos/:reelVideoId', async (req, res) => {
    const id = req.params.reelVideoId
    let video
    try {
      video = (
        await pool.query('SELECT size, content_type FROM reel_videos WHERE id = $1 AND complete', [id])
      ).rows[0]
    } catch (error) {
      if (error.code === '42P01') return res.sendStatus(404)
      throw error
    }
    if (!video || !types.includes(video.content_type)) return res.sendStatus(404)
    const size = video.size
    let start = 0
    let end = size - 1
    const range = req.get('range')
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range)
      if (!match || (!match[1] && !match[2]))
        return res.set('Content-Range', `bytes */${size}`).sendStatus(416)
      if (match[1]) {
        start = Number(match[1])
        end = Math.min(match[2] ? Number(match[2]) : size - 1, size - 1)
      } else start = Math.max(0, size - Number(match[2]))
      if (!Number.isSafeInteger(start) || start >= size || start > end)
        return res.set('Content-Range', `bytes */${size}`).sendStatus(416)
      // Keep each range response below the serverless payload limit. Players fetch the next range as needed.
      end = Math.min(end, start + chunkSize - 1)
      res.status(206).set('Content-Range', `bytes ${start}-${end}/${size}`)
    }
    res.set({
      'Content-Type': video.content_type,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    })
    if (req.method === 'HEAD') return res.end()

    async function* readParts() {
      for (let part = Math.floor(start / chunkSize); part <= Math.floor(end / chunkSize); part++) {
        const offset = part * chunkSize
        const from = Math.max(0, start - offset)
        const length = Math.min(chunkSize, end - offset + 1) - from
        const { rows } = await pool.query(
          'SELECT substring(content FROM $3::integer FOR $4::integer) AS content FROM reel_video_parts WHERE video_id = $1 AND part = $2',
          [id, part, from + 1, length]
        )
        if (!rows.length) throw new Error('Stored video part missing')
        yield Buffer.from(rows[0].content)
      }
    }
    await pipeline(Readable.from(readParts()), res).catch((error) => {
      if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') console.error('Reel stream failed:', error.message)
    })
  })
}
