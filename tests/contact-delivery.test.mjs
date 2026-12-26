import test from 'node:test'
import assert from 'node:assert/strict'
import { POST } from '../app/api/contact/route.ts'

const host = 'www.dacosta-music.com'
const request = (fields = {}) => new Request('https://' + host + '/api/contact', {
  method: 'POST',
  headers: { host, 'content-type': 'application/json' },
  body: JSON.stringify({
    name: 'Visitante', email: 'visitor@example.com', title: 'other',
    message: 'Teste de contacto', selectedArtists: [], token: 'test-token', ...fields,
  }),
})

// Each test file runs in its own Node process. Never contact live services.
process.env.DC_CONTACT_PREVIEW = '0'
process.env.TURNSTILE_SITE_KEY = 'test-site'
process.env.TURNSTILE_SECRET = 'test-secret'
process.env.TURNSTILE_HOSTNAMES = host
process.env.RESEND_API_KEY = 're_test'

function mockDelivery(t, { verified = true, status = 200, result = { id: 'test-id' } } = {}) {
  const sent = []
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
      return Response.json({ success: verified, action: 'contact', hostname: host })
    }
    assert.equal(url, 'https://api.resend.com/emails')
    sent.push(JSON.parse(init.body))
    return Response.json(result, { status })
  })
  return sent
}

for (const title of ['booking', 'press', 'collaboration', 'other']) {
  test('envio exclusivo para socials com resposta ao visitante, assunto ' + title, async t => {
    const sent = mockDelivery(t)
    const selectedArtists = title === 'booking' ? ['Caiiro', 'BREYTH'] : []
    const res = await POST(request({ title, selectedArtists }))
    assert.equal(res.status, 200)
    assert.deepEqual(await res.json(), { success: true })
    assert.equal(sent.length, 1)
    const [mail] = sent
    assert.deepEqual(mail.to, ['socials@dacosta-music.com'])
    assert.equal(mail.reply_to, 'visitor@example.com')
    assert.equal(mail.from, 'Da Costa Music <bookings@dacosta-music.com>')
    assert.ok(!mail.cc && !mail.bcc && !mail.html)
    assert.match(mail.text, /Teste de contacto/)
    assert.doesNotMatch(JSON.stringify(mail), /test-token|test-secret/)
    if (title === 'booking') assert.match(mail.text, /Artists: Caiiro, BREYTH/)
  })
}

test('impede o reencaminhamento e bloqueia mensagens sem validação do Turnstile', async t => {
  const sent = mockDelivery(t, { verified: false })
  assert.equal((await POST(request({ to: 'other@example.com' }))).status, 400)
  assert.equal((await POST(request({ bcc: 'other@example.com' }))).status, 400)
  assert.equal((await POST(request())).status, 403)
  assert.equal(sent.length, 0)
})

test('recusa do fornecedor não produz confirmação nem expõe detalhes', async t => {
  const sent = mockDelivery(t, { status: 403, result: { name: 'validation_error', message: 'internal error' } })
  const res = await POST(request())
  assert.equal(sent.length, 1)
  assert.equal(res.status, 502)
  assert.deepEqual(await res.json(), { success: false })
})
