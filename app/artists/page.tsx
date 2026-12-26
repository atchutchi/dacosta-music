import ArtistGrid from "@/components/artist-grid"
import { pageMetadata } from "@/lib/page-metadata"

export const metadata = pageMetadata("Artists", "/artists", "Explore the Da Costa Music artist roster and enquire about worldwide bookings.")

export default function ArtistsPage() {
  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="container mx-auto px-4">
        <div data-reveal className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">Our Artists</h1>
          <p className="text-white/80 max-w-2xl mx-auto">
            Representing forward-thinking talent in electronic music, our roster features boundary-pushing artists who are redefining the global dance music landscape.
          </p>
        </div>
        <ArtistGrid showBio />
      </div>
    </div>
  )
}
