import { roster } from './artist-roster.ts'

export const CONTACT_INBOX = 'socials@dacosta-music.com'

export const BOOKING_OPTIONS: Readonly<Record<string, string>> = {
  b2b: 'B2B',
  ...Object.fromEntries(roster.map(artist => [artist.id, artist.name])),
}

export const SERVICE_NAMES: Readonly<Record<string,string>> = {
  turnkey:'Turnkey Service', booking:'Worldwide Booking', 'travel-logistics':'Travel & Logistics Management',
  management:'Artist Management', branding:'Artist Image & Branding', finance:'Artist Finance & Administrative Organization',
}
export function getContactContext(search:string) {
  const params = new URLSearchParams(search)
  const artistSlug = params.get('artist') ?? ''
  const artist = Object.hasOwn(BOOKING_OPTIONS,artistSlug) ? BOOKING_OPTIONS[artistSlug] : undefined
  if (artist) return {subject:'booking',artists:[artist],message:''}
  const serviceSlug = params.get('service') ?? ''
  const service = Object.hasOwn(SERVICE_NAMES,serviceSlug) ? SERVICE_NAMES[serviceSlug] : undefined
  return service ? {subject:'other',artists:[] as string[],message:`I'm interested in ${service}.\n\n`} : null
}
