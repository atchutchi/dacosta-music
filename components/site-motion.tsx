"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { usePathname } from "next/navigation"
import { ArrowUpRight, AudioLines, Pause } from "lucide-react"
import { lightField } from "@/lib/light-field"

function followPointer(cursor: HTMLDivElement) {
  const fine = matchMedia("(any-hover: hover) and (any-pointer: fine)")
  const root = document.documentElement
  function hide() {
    root.removeAttribute("data-dc-pointer")
    cursor.hidden = true
  }
  function move(e: PointerEvent) {
    if (!fine.matches || e.pointerType !== "mouse" || !(e.target instanceof Element) ||
        e.target.closest('input, textarea, select, iframe, video, [contenteditable], [role="dialog"], [role="listbox"], :disabled')) {
      hide()
      return
    }
    const link = e.target.closest("a, button, [role=button], label, summary")
    const mode = link?.matches('a[href^="/artists/"]') ? "profile" : link ? "link" : "idle"
    if (cursor.dataset.mode !== mode) cursor.dataset.mode = mode
    cursor.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`
    if (cursor.hidden) {
      cursor.hidden = false
      root.dataset.dcPointer = "true"
    }
  }
  function press() {
    if (!cursor.hidden) cursor.firstElementChild?.animate([{ scale: 0.75 }, { scale: 1 }], { duration: 230 })
  }
  document.addEventListener("pointermove", move, { passive: true })
  document.addEventListener("pointerover", move)
  document.addEventListener("pointerdown", press)
  document.addEventListener("pointerleave", hide)
  document.addEventListener("keydown", hide)
  window.addEventListener("blur", hide)
  fine.addEventListener("change", hide)
  return () => {
    hide()
    document.removeEventListener("pointermove", move)
    document.removeEventListener("pointerover", move)
    document.removeEventListener("pointerdown", press)
    document.removeEventListener("pointerleave", hide)
    document.removeEventListener("keydown", hide)
    window.removeEventListener("blur", hide)
    fine.removeEventListener("change", hide)
  }
}

function revealSections() {
  const main = document.querySelector("main")
  if (!main || !("IntersectionObserver" in window)) return () => {}
  const animations = new Set<Animation>()
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      observer.unobserve(entry.target)
      const el = entry.target
      if (el.contains(document.activeElement)) continue
      const isItem = el.hasAttribute("data-stagger")
      const delay = isItem ? Number(el.getAttribute("data-stagger")) * 85 : 0
      const effect = el.animate([
        { opacity: 0.06, translate: isItem ? "0 58px" : "0 42px", scale: isItem ? 0.94 : 0.985 },
        { opacity: 1, translate: "0 0", scale: 1 },
      ], { duration: isItem ? 780 : 670, delay, easing: "cubic-bezier(.2,.72,.15,1)", fill: "backwards" })
      animations.add(effect)
      effect.onfinish = () => animations.delete(effect)
    }
  }, { rootMargin: "0px 0px -3% 0px" })
  const selector = "[data-reveal], [data-stagger]"
  function observe(node: Element) {
    if (node.matches(selector)) observer.observe(node)
    node.querySelectorAll(selector).forEach(item => observer.observe(item))
  }
  observe(main)
  const footer = document.querySelector("footer")
  if (footer) observer.observe(footer)
  // Profiles and products can mount after navigation.
  const updates = new MutationObserver(records => {
    for (const record of records) record.addedNodes.forEach(node => {
      if (node instanceof Element) observe(node)
    })
  })
  updates.observe(main, { childList: true, subtree: true })
  return () => {
    updates.disconnect()
    observer.disconnect()
    animations.forEach(animation => animation.cancel())
  }
}

export default function SiteMotion() {
  const pathname = usePathname()
  const [allowed, setAllowed] = useState(false)
  const [paused, setPaused] = useState(false)
  const field = useRef<HTMLCanvasElement>(null)
  const cursor = useRef<HTMLDivElement>(null)
  const publicPage = /^\/(?:$|artists(?:\/|$)|services$|events(?:\/|$)|blog(?:\/|$)|shop(?:$|\/product\/))/.test(pathname)
  const enabled = publicPage && allowed && !paused

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)")
    const update = () => setAllowed(!reduced.matches)
    try { setPaused(localStorage.getItem("dc-motion") === "off") } catch {}
    update()
    reduced.addEventListener("change", update)
    return () => reduced.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    if (!enabled || !field.current || !cursor.current) return
    const stopLights = lightField(field.current, pathname === "/")
    const stopPointer = followPointer(cursor.current)
    const stopReveals = revealSections()
    return () => {
      stopPointer()
      stopLights()
      stopReveals()
    }
  }, [enabled, pathname])

  if (!allowed || !publicPage) return null
  const label = paused ? "Enable visual effects" : "Pause visual effects"
  return (
    <>
      <button
        type="button" aria-label={label} title={label}
        className="dc-toggle" onClick={() => {
          try { localStorage.setItem("dc-motion", paused ? "on" : "off") } catch {}
          setPaused(!paused)
        }}
      >
        {paused ? <Pause size={17} /> : <AudioLines size={19} />}
      </button>
      {enabled && createPortal(
        <>
          <canvas ref={field} aria-hidden="true" className="dc-light" />
          <div ref={cursor} aria-hidden="true" hidden className="dc-pointer">
            <span><ArrowUpRight size={22} /></span>
          </div>
        </>, document.body
      )}
    </>
  )
}
