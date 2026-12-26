import test from 'node:test'
import assert from 'node:assert/strict'
import { contactConfig, contactSchema, verifyContactToken } from '../lib/contact-security.ts'
import { shouldSkipApiCsrf, verifyApiDoubleSubmitCsrf } from '../lib/csrf-edge-verify.ts'

const valid = { name: 'Test', email: 'test@example.com', title: 'booking', selectedArtists: ['Caiiro'], message: 'Test', token: 'test' }

test('o contacto aceita apenas os campos e os artistas previstos', () => {
  assert.ok(contactSchema.safeParse(valid).success)
  for (const change of [{ message: ' ' }, { title: 'other' }, { selectedArtists: [] }, { selectedArtists: ['unknown'] },
    { selectedArtists: ['Caiiro','Caiiro'] }, { token: '' }, { token: 'a'.repeat(2049) }, { to: 'test@example.com' }]) {
    assert.equal(contactSchema.safeParse({...valid,...change}).success, false)
  }
})

test('o modo de demonstração fica limitado à máquina local', () => {
  process.env.DC_CONTACT_PREVIEW = '1'
  delete process.env.VERCEL
  assert.equal(contactConfig('127.0.0.1:3257').preview, true)
  assert.equal(contactConfig('www.dacosta-music.com'), null)
  process.env.VERCEL = '1'
  assert.equal(contactConfig('localhost'), null)
  delete process.env.DC_CONTACT_PREVIEW
  process.env.TURNSTILE_SITE_KEY = 'test'
  process.env.TURNSTILE_SECRET = 'test'
  process.env.TURNSTILE_HOSTNAMES = 'localhost,www.dacosta-music.com'
  assert.equal(contactConfig('localhost'), null)
  assert.equal(contactConfig('www.dacosta-music.com').preview, false)
  process.env.TURNSTILE_SECRET = '1x0000000000000000000000000000000AA'
  assert.equal(contactConfig('www.dacosta-music.com'), null)
})

test('Turnstile exige domínio, acção e confirmação válida antes do envio', async t => {
  const config = { preview: false, hosts: ['www.dacosta-music.com'], secret: 'test' }
  const ok = { success: true, hostname: config.hosts[0], action: 'contact' }
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json(ok))
  assert.equal(await verifyContactToken('test', config), true)
  for (const override of [{hostname: 'example.com'}, {action: 'login'}, {success: false, 'error-codes': ['timeout-or-duplicate']}]) {
    request.mock.mockImplementation(async () => Response.json({...ok, ...override}))
    assert.equal(await verifyContactToken('test', config), false)
  }
  request.mock.mockImplementation(async () => { throw Error('offline') })
  assert.equal(await verifyContactToken('test', config), false)
})

test('os pedidos de contacto exigem o cookie e o cabeçalho CSRF correspondentes', () => {
  const token = 'a'.repeat(64)
  const check = (cookie, header) => verifyApiDoubleSubmitCsrf(new Request('https://example.com/api/contact', {
    method: 'POST', headers: {cookie: 'csrf_token=' + cookie, 'x-csrf-token': header},
  }))
  assert.ok(check(token, token))
  assert.equal(check('%', '%'), false)
  assert.equal(check(token, 'b'.repeat(64)), false)
  assert.equal(shouldSkipApiCsrf('/api/contact'), false)
  assert.equal(shouldSkipApiCsrf('/api/emails/other'), false)
  assert.ok(shouldSkipApiCsrf('/api/webhooks/stripe'))
  assert.ok(shouldSkipApiCsrf('/api/webhooks/paypal'))
})
