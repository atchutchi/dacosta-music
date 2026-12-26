"use client"

import Script from "next/script"
import { useEffect, useRef, useState } from "react"
import { CONTACT_INBOX } from "@/lib/contact-context"

type Turnstile = {
  render: (node: HTMLElement, options: Record<string, unknown>) => string
  remove: (id: string) => void
}

export default function ContactCheck({ sitekey, nonce, onToken }: {
  sitekey: string
  nonce: string
  onToken: (token: string) => void
}) {
  const box = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!box.current || !sitekey) return
    if (!("IntersectionObserver" in window)) {
      setNear(true)
      return
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect()
        setNear(true)
      }
    }, { rootMargin: "600px" })
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [sitekey])

  useEffect(() => {
    const api = (window as Window & { turnstile?: Turnstile }).turnstile
    if (!box.current || !ready || !api) return
    const id = api.render(box.current, {
      sitekey, theme: "dark", size: "flexible", action: "contact",
      callback: (token: string) => { setFailed(false); onToken(token) },
      "error-callback": () => { setFailed(true); onToken("") },
      "expired-callback": () => onToken(""),
      "timeout-callback": () => onToken(""),
    })
    return () => api.remove(id)
  }, [ready, sitekey, onToken])

  return <>
    {near && <Script
      src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
      nonce={nonce}
      onReady={() => setReady(true)}
      onError={() => setFailed(true)}
    />}
    <div ref={box} />
    {(!sitekey || failed) && <p role="alert" className="text-sm text-white/80">
      Verification is unavailable. Please email <a className="underline" href={`mailto:${CONTACT_INBOX}`}>{CONTACT_INBOX}</a>.
    </p>}
  </>
}
