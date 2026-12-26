import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { roster } from "@/lib/artist-roster"

export default function ArtistGrid({ showBio = false }: { showBio?: boolean }) {
  return (
    <ul className={`grid gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4 ${showBio ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2"}`}>
      {roster.map((artist, index) => (
        <li key={artist.id} data-stagger={index}>
          <Link
            href={`/artists/${artist.id}`}
            aria-label={`View profile: ${artist.name}`}
            className="group block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-white/5">
              <Image
                src={artist.image}
                alt={artist.name}
                fill
                sizes={showBio ? "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw" : "(max-width: 1023px) 50vw, 25vw"}
                className="object-cover object-top motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                quality={85}
              />
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 sm:mt-4">
              <div className="relative h-9 w-3/4 max-w-36 sm:h-14">
                <Image src={artist.logo} alt="" fill sizes="144px" quality={90} className="object-contain object-left" />
              </div>
              <ArrowUpRight aria-hidden="true" className="size-5 shrink-0 text-white/75 group-hover:text-white sm:size-6" />
            </div>
          </Link>
          {showBio && <p className="mt-3 text-white/70">{artist.bio}</p>}
        </li>
      ))}
    </ul>
  )
}
