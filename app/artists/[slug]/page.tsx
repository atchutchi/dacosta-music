import { notFound } from "next/navigation"
import { findArtist } from "@/lib/artist-roster"
import { pageMetadata } from "@/lib/page-metadata"
import Profile from "./artist-profile"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const artist = findArtist(slug)
  if (!artist) return { title: "Artist not found", robots: { index: false, follow: false } }
  return pageMetadata(artist.name, "/artists/" + slug, `Discover ${artist.name} and enquire about bookings with Da Costa Music.`, artist.image)
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  if (!findArtist(slug)) notFound()
  return <Profile />
}
