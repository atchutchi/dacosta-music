import { headers } from "next/headers"
import { contactConfig } from "@/lib/contact-security"
import { pageMetadata } from '@/lib/page-metadata'
export const metadata = pageMetadata('Artist management and worldwide bookings','/','Artist management, worldwide bookings and official merchandise from Da Costa Music.')
import { Suspense } from 'react'
import MerchSection from "@/components/merch-section"
import HeroSection from "@/components/hero-section"
import AboutSection from "@/components/about-section"
import RosterSection from "@/components/roster-section"
import MusicSection from "@/components/music-section"
import ContactSection from "@/components/contact-section"

export default async function Home() {
  const request = await headers()
  const config = contactConfig(request.get("host") || "")
  return (
    <div className="flex flex-col min-h-screen">
      <HeroSection />

      <AboutSection />

      <RosterSection />

      <MerchSection />

      <MusicSection />

      <Suspense fallback={<div className="py-20 text-center">Loading contact form...</div>}><ContactSection
        sitekey={config?.sitekey || ""}
        nonce={request.get("x-nonce") || ""}
        preview={config?.preview ?? false}
      /></Suspense>
    </div>
  )
}
