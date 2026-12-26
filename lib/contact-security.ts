import { z } from "zod"
import { BOOKING_OPTIONS } from "./contact-context.ts"

const names = Object.values(BOOKING_OPTIONS)
export const contactSchema = z.object({
  name: z.string().trim().min(1).max(120).regex(/^[^\r\n<>]+$/),
  email: z.string().trim().max(254).email(),
  title: z.enum(["booking", "press", "collaboration", "other"]),
  message: z.string().trim().min(1).max(5000),
  selectedArtists: z.array(z.string().refine(value => names.includes(value))).max(names.length),
  token: z.string().trim().min(1).max(2048),
}).strict().refine(({ title, selectedArtists }) =>
  (title === "booking") === (selectedArtists.length > 0) &&
  new Set(selectedArtists).size === selectedArtists.length
)

export function contactConfig(host: string) {
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
  if (process.env.DC_CONTACT_PREVIEW === "1") {
    if (!local || process.env.VERCEL === "1") return null
    // Official test keys. This branch cannot deliver email.
    return {
      preview: true,
      sitekey: "1x00000000000000000000AA",
      secret: "1x0000000000000000000000000000000AA",
      hosts: ["example.com"],
    }
  }
  const sitekey = process.env.TURNSTILE_SITE_KEY?.trim()
  const secret = process.env.TURNSTILE_SECRET?.trim()
  const hosts: string[] = (process.env.TURNSTILE_HOSTNAMES || "").split(",").map(h => h.trim())
    .filter(h => h === "www.dacosta-music.com" || h === "dacosta-music.com")
  if (!sitekey || !secret || !hosts.includes(host) || /^[123]x0{10}/.test(secret) || /^[123]x0{10}/.test(sitekey)) return null
  return { preview: false, sitekey, secret, hosts: [host] }
}

export async function verifyContactToken(token: string, config: NonNullable<ReturnType<typeof contactConfig>>) {
  if (!token || token.length > 2048) return false
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: config.secret, response: token }),
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    })
    if (!response.ok) return false
    const result = await response.json()
    return result.success === true && config.hosts.includes(result.hostname) &&
      (config.preview ? !result.action || result.action === "contact" : result.action === "contact")
  } catch {
    return false
  }
}
