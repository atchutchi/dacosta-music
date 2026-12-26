import Link from "next/link"
import ArtistGrid from "@/components/artist-grid"
import { Button } from "@/components/ui/button"

export default function RosterSection() {
  return (
    <section id="roster" aria-labelledby="roster-title" className="bg-black py-16 md:py-20">
      <div className="container mx-auto px-4">
        <h2 data-reveal id="roster-title" className="mb-8 text-center text-3xl font-bold md:mb-12 md:text-4xl">
          Artist Roster
        </h2>
        <ArtistGrid />
        <div className="mt-10 text-center">
          <Button asChild variant="outline" className="border-white text-white hover:bg-white/10">
            <Link href="/artists">Artist biographies</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
