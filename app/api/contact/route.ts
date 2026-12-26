import { Resend } from "resend"
import { CONTACT_INBOX } from "../../../lib/contact-context.ts"
import { contactConfig, contactSchema, verifyContactToken } from "../../../lib/contact-security.ts"

const subjects = {
  booking: "Artist booking",
  press: "Press inquiry",
  collaboration: "Collaboration",
  other: "General inquiry",
}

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

  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) return fail(503)

  const artists = selectedArtists.join(", ")
  const subject = subjects[title] + (artists ? " | " + artists : "")
  try {
    const { data, error } = await new Resend(apiKey).emails.send({
      from: "Da Costa Music <bookings@dacosta-music.com>",
      to: [CONTACT_INBOX],
      replyTo: email,
      subject: "[Da Costa Music] " + subject,
      text: [
        "Name: " + name,
        "Email: " + email,
        "Subject: " + subjects[title],
        ...(artists ? ["Artists: " + artists] : []),
        "",
        message,
      ].join("\n"),
    }, { signal: AbortSignal.timeout(12000) })
    if (error || !data?.id) {
      console.error("Resend contact failure", error?.name ?? "missing_id")
      return fail(502)
    }
    return Response.json({ success: true })
  } catch {
    console.error("Resend contact request failed")
    return fail(502)
  }
}
