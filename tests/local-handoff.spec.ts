import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import pg from 'pg'

const runId = 'qa-' + Date.now().toString(36)
const phone = '+1 202 555 0143'
const departure = '2099-02-11'
const customerName = 'QA Traveller ' + runId

let api: APIRequestContext
const createdBookingIds: string[] = []
const createdInquiryIds: string[] = []

async function json(path: string, options?: Parameters<APIRequestContext['fetch']>[1]) {
  const response = await api.fetch('/api/' + path, options)
  expect(response.ok(), path + ': ' + response.status()).toBeTruthy()
  if (response.status() === 204) return undefined
  return response.json()
}

async function go(page: Page, route: string) {
  await page.goto('/#/' + route, { waitUntil: 'domcontentloaded' })
}

async function cleanupTestRows() {
  if (!createdBookingIds.length && !createdInquiryIds.length) return
  if (process.env.DATABASE_URL || !process.env.PGPASSWORD) return
  const cleanDb = new pg.Client({
    host: process.env.PGHOST || '127.0.0.1',
    port: Number(process.env.PGPORT || 5432),
    database: process.env.PGDATABASE || 'royal_routes_kashmir_db',
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD,
  })
  await cleanDb.connect()
  try {
    if (createdBookingIds.length) {
      await cleanDb.query('DELETE FROM bookings WHERE booking_id = ANY($1::text[])', [createdBookingIds])
    }
    if (createdInquiryIds.length) {
      await cleanDb.query('DELETE FROM inquiries WHERE id = ANY($1::text[])', [createdInquiryIds])
    }
  } finally {
    await cleanDb.end()
  }
}

test.beforeAll(async ({ playwright, baseURL }) => {
  api = await playwright.request.newContext({ baseURL })
  const health = await json('health')
  expect(health.status).toBe('online')
})

test.afterAll(async () => {
  try {
    await cleanupTestRows()
  } finally {
    await api?.dispose()
  }
})

test('admin routes are completely removed from the backend', async ({ request }) => {
  const removedGets = ['bookings', 'inquiries', 'stats', 'admin/offers', 'admin/verify']
  for (const path of removedGets) {
    expect([404, 405], `GET /api/${path}`).toContain((await request.get('/api/' + path)).status())
  }
  const removedPosts = [
    'admin/login',
    'admin/logout',
    'destinations',
    'packages',
    'stays',
    'offers',
    'reels',
    'addons',
    'upload',
    'upload-multiple',
    'upload-pdf',
    'reel-videos',
  ]
  for (const path of removedPosts) {
    expect([404, 405], `POST /api/${path}`).toContain((await request.post('/api/' + path, { data: {} })).status())
  }
  expect([404, 405]).toContain(
    (await request.put('/api/storefront/trust-stats', { data: {} })).status(),
  )
})

test('public catalog API endpoints return Royal Routes Kashmir data cleanly', async () => {
  const publicRoutes = [
    'bootstrap',
    'destinations',
    'packages',
    'stays',
    'road-trips',
    'stories',
    'offers',
    'reels',
    'hero-slides',
    'reviews',
    'faqs',
    'addons',
    'storefront-config',
  ]
  for (const route of publicRoutes) {
    const payload = await json(route)
    expect(payload, `/api/${route} should return a payload`).toBeTruthy()
  }
})

test('visiting /#/admin renders no admin panel', async ({ page }) => {
  await go(page, 'admin')
  await expect(page.getByRole('heading', { name: 'Executive Dashboard' })).toHaveCount(0)
  await expect(page.getByLabel('Admin email address')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Authenticate & Unlock Console' })).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
})

test('booking submission issues an RRK- reference and lookup stays privacy-safe', async ({ page }) => {
  const packages = await json('packages')
  expect(packages.length).toBeGreaterThan(0)
  const samplePkg = packages[0]

  await go(page, 'package/' + samplePkg.id)
  await expect(page.getByRole('heading', { name: samplePkg.title }).first()).toBeVisible()

  const closeCallback = page.getByRole('button', { name: 'Close popup' })
  if (await closeCallback.isVisible().catch(() => false)) {
    await closeCallback.click()
  }
  await page.getByRole('button', { name: 'Book / Request Quote', exact: true }).first().click()
  await page.getByLabel('Preferred departure').first().fill(departure)
  await page.getByRole('button', { name: 'Continue to contact details' }).click()
  await page.getByLabel('Full name').fill(customerName)
  await page.getByLabel('Phone or WhatsApp').fill(phone)
  await page.getByRole('button', { name: 'Send quote request' }).click()
  await expect(page.getByRole('heading', { name: 'Request received' })).toBeVisible()

  const bookingId = (await page.locator('.quote-reference').innerText()).trim()
  expect(bookingId).toMatch(/^RRK-/)
  createdBookingIds.push(bookingId)

  const lookup = await json('bookings/lookup', { method: 'POST', data: { bookingId, phone } })
  expect(lookup.success).toBe(true)
  expect(lookup.booking.bookingId).toBe(bookingId)
  expect(lookup.booking).not.toHaveProperty('customerName')
  expect(lookup.booking).not.toHaveProperty('specialRequests')
  expect((await api.post('/api/bookings/lookup', { data: { bookingId, phone: '5550143' } })).ok()).toBeFalsy()
})

test('callback and support forms submit cleanly to the public inquiry endpoint', async ({ page }) => {
  await go(page, 'contact')
  await expect(page.locator('body')).toContainText('Royal Routes Kashmir')
  await expect(page.locator('body')).toContainText('+91 84930 02877')
  await expect(page.locator('body')).not.toContainText('86889')
  await expect(page.locator('body')).not.toContainText('79895')
  await expect(page.locator('body')).not.toContainText('78079')
  await expect(page.locator('body')).not.toContainText(/crazy tours/i)

  const [callbackResp] = await Promise.all([
    page.waitForResponse((resp) => new URL(resp.url()).pathname === '/api/inquiries' && resp.request().method() === 'POST'),
    (async () => {
      await page.getByLabel('Your Name').fill(customerName + ' callback')
      await page.locator('main').getByLabel('Phone Number', { exact: false }).fill(phone)
      await page.getByLabel('What can we help you with?').fill('Synthetic callback request')
      await page.getByRole('button', { name: 'Request Callback', exact: true }).first().click()
    })(),
  ])
  expect(callbackResp.ok()).toBeTruthy()
  const callbackData = await callbackResp.json()
  expect(callbackData.id).toMatch(/^INQ-/)
  createdInquiryIds.push(callbackData.id)
  await expect(page.getByRole('status')).toContainText('INQ-')

  await go(page, 'help')
  const [supportResp] = await Promise.all([
    page.waitForResponse((resp) => new URL(resp.url()).pathname === '/api/inquiries' && resp.request().method() === 'POST'),
    (async () => {
      await page.locator('main').getByLabel('Full name', { exact: true }).fill(customerName + ' support')
      await page.getByLabel('Phone or WhatsApp').fill(phone)
      await page.getByLabel('Subject', { exact: true }).fill('Synthetic support request')
      await page.getByLabel('Message / Request Details').fill('Please check the test itinerary.')
      await page.getByRole('button', { name: 'Submit Support Ticket' }).click()
    })(),
  ])
  expect(supportResp.ok()).toBeTruthy()
  const supportData = await supportResp.json()
  expect(supportData.id).toMatch(/^SUP-/)
  createdInquiryIds.push(supportData.id)
  await expect(page.getByRole('status')).toContainText('SUP-')
})

test('mobile navigation and saved trips work without covering homepage search', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await go(page, '')
  await expect(page.getByRole('button', { name: 'Search journeys' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Trip inquiry', exact: true })).toBeHidden()
  await page.getByRole('button', { name: 'Toggle navigation menu' }).click()
  await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('button', { name: 'Holidays & Packages' }).click()
  const card = page.locator('article').first()
  await card.getByRole('button', { name: /save/i }).first().click()
  await page.reload()
  await expect(page.getByRole('button', { name: '1 saved trips' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})

test('public navigation and information pages render with Royal Routes Kashmir branding', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  for (const route of [
    '',
    'destination/kashmir',
    'destination/manali',
    'destination/kasol',
    'destination/shimla',
    'packages',
    'stays',
    'road-trips',
    'stories',
    'offers',
    'about',
    'contact',
    'help',
    'manage-booking',
    'terms',
    'privacy',
  ]) {
    await go(page, route)
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Journey unavailable' })).toHaveCount(0)
    await expect(page.locator('body')).not.toContainText(/crazy tours/i)
    await expect(page.locator('body')).not.toContainText('8688915489')
    await expect(page.locator('body')).not.toContainText('7989515104')
    await expect(page.locator('body')).not.toContainText('7807967800')
  }
  await expect(page.locator('a[href*="wa.me/918493002877"]').first()).toBeVisible()
  expect(errors).toEqual([])
})
