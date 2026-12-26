import { contactConfig, contactSchema, verifyContactToken } from "@/lib/contact-security"

function fail(status: number) {
  return Response.json({ success: false }, { status })
}

export async function POST(request: Request) {
  const config = contactConfig(request.headers.get("host") || "")
  if (!config) return fail(503)
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return fail(415)
  const limit = 32768
  if (Number(request.headers.get("content-length")) > limit) return fail(413)
  const reader = request.body?.getReader()
  if (!reader) return fail(400)
  const bytes = new Uint8Array(limit)
  let size = 0
  let input: unknown
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (value.length > limit - size) {
        await reader.cancel()
        return fail(413)
      }
      bytes.set(value, size)
      size += value.length
    }
    input = JSON.parse(new TextDecoder().decode(bytes.subarray(0, size)))
  } catch {
    return fail(400)
  }
  const parsed = contactSchema.safeParse(input)
  if (!parsed.success) return fail(400)
  const { token, selectedArtists, name, email, title, message } = parsed.data
  if (!(await verifyContactToken(token, config))) return fail(403)
  if (config.preview) return Response.json({ preview: true })

  const credentials = {
    service_id: process.env.EMAILJS_SERVICE_ID,
    template_id: process.env.EMAILJS_TEMPLATE_ID,
    user_id: process.env.EMAILJS_PUBLIC_KEY,
    accessToken: process.env.EMAILJS_PRIVATE_KEY,
  }
  if (Object.values(credentials).some(value => !value?.trim())) return fail(503)
  try {
    const delivery = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...credentials,
        template_params: { name, email, title, message, artists: selectedArtists.join(", ") },
      }),
      signal: AbortSignal.timeout(12000),
      cache: "no-store",
    })
    if (!delivery.ok) return fail(502)
    return Response.json({ success: true })
  } catch {
    return fail(502)
  }
}
