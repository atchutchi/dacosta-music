// The wave and the dust share a single, capped animation loop.
export function lightField(canvas: HTMLCanvasElement, home: boolean) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return () => {}
  let width = 0, height = 0, frame = 0, last = 0, time = 0
  let scroll = window.scrollY, energy = 0
  let pointerX = -1000, pointerY = -1000
  const dust = Array.from({ length: 340 }, () => ({
    x: Math.random(), y: Math.random(), depth: 0.3 + Math.random() * 0.7,
    phase: Math.random() * Math.PI * 2,
  }))

  function resize() {
    width = window.innerWidth
    height = window.innerHeight
    const scale = Math.min(window.devicePixelRatio || 1, 1.5, 2100 / width)
    canvas.width = width * scale
    canvas.height = height * scale
    ctx!.setTransform(scale, 0, 0, scale, 0, 0)
  }

  function draw(now: number) {
    frame = requestAnimationFrame(draw)
    if (now - last < (width < 700 ? 40 : 32)) return
    const dt = Math.min((now - last) / 1000, 0.07)
    time += dt
    last = now
    const dy = window.scrollY - scroll
    scroll += dy
    energy = Math.min(1, energy * Math.exp(-dt * 4) + Math.abs(dy) / 240)
    const hero = home ? Math.max(0, 1 - scroll / height) : 0
    const c = ctx!
    c.clearRect(0, 0, width, height)
    const beat = (0.5 + 0.5 * Math.sin(time * Math.PI * 2)) ** 3
    // Moving cones and soft spill, with a much lower intensity outside the opening scene.
    const level = 0.12 + hero * 0.88 + energy * 0.26
    c.save()
    c.globalCompositeOperation = "lighter"
    for (const side of [-1, 1]) {
      const hue = side < 0 ? "255,86,32" : "104,115,255"
      const source = width * (0.5 + side * 0.36)
      const reach = Math.min(width * 0.43, height * 0.84)
      const sweep = Math.sin(time * 0.72 + side * 1.4) * 0.23
      const pool = c.createRadialGradient(source, height * 0.4, 0, source, height * 0.4, reach)
      pool.addColorStop(0, "rgba(" + hue + ",0.27)")
      pool.addColorStop(1, "rgba(" + hue + ",0)")
      c.globalAlpha = level * (0.82 + beat * 0.18)
      c.fillStyle = pool
      c.fillRect(0, 0, width, height)
      for (let j = 0; j < 4; j++) {
        const dest = source - side * reach * (0.05 + j * 0.34 + sweep)
        const spread = reach * (j === 2 ? 0.27 : 0.11)
        const start = -height * 0.07
        const end = height * (0.9 + 0.12 * sweep)
        const light = c.createLinearGradient(source, start, dest, end)
        light.addColorStop(0, "rgba(" + hue + ",0.06)")
        light.addColorStop(0.35, "rgba(" + hue + ",0.21)")
        light.addColorStop(1, "rgba(" + hue + ",0)")
        c.fillStyle = light
        for (let k = 1; k <= 4; k++) {
          const edge = spread * k / 4
          c.globalAlpha = level * (0.18 + 0.045 * beat)
          c.beginPath()
          c.moveTo(source, start)
          c.lineTo(dest - edge, end)
          c.lineTo(dest + edge, end)
          c.closePath()
          c.fill()
        }
      }
    }
    c.restore()
    const spectrum = c.createLinearGradient(0, 0, width, 0)
    spectrum.addColorStop(0, "#ff7755")
    spectrum.addColorStop(0.45, "#ffe4cc")
    spectrum.addColorStop(0.65, "#f5f2ff")
    spectrum.addColorStop(1, "#929cff")
    c.fillStyle = spectrum
    const count = Math.min(dust.length, Math.ceil(width * height / 3900) + 62)
    for (let i = 0; i < count; i++) {
      const p = dust[i]
      const x = p.x * width + Math.sin(time * 0.51 + p.phase) * 22
      const drift = (time * 22 + scroll * 0.31) * p.depth
      const y = ((p.y * height - drift) % height + height) % height
      const dx = x - pointerX, dy = y - pointerY
      const proximity = Math.max(0, 1 - Math.hypot(dx, dy) / 135)
      const glow = (0.65 + Math.sin(time * 1.85 + p.phase) * 0.35) * p.depth
      const radius = 0.5 + glow * (1.3 + beat * hero * 0.48) + proximity
      c.globalAlpha = Math.min(1, glow * (0.37 + hero * 0.6 + energy * 0.38) + proximity * 0.6)
      const px = x + dx * proximity * 0.65, py = y + dy * proximity * 0.65
      c.beginPath()
      c.arc(px, py, radius, 0, Math.PI * 2)
      c.fill()
      if (radius > 1.2) {
        c.globalAlpha *= 0.12
        c.beginPath()
        c.arc(px, py, radius * 3.2, 0, Math.PI * 2)
        c.fill()
      }
    }

    // Dotted sound waves sit beneath the hero controls and follow the scroll.
    if (hero > 0) {
      const base = height * 0.88 - scroll * 0.85
      const amp = Math.min(height * 0.075, width * 0.08)
      const step = width < 700 ? 4 : 5
      for (let row = 0; row < 19; row++) {
        const v = row / 18
        c.globalAlpha = hero * (0.18 + 0.64 * (1 - Math.abs(2 * v - 1)))
        for (let x = 0; x < width; x += step) {
          const u = x / width
          const pulse = Math.exp(-(((x - pointerX) / 145) ** 2))
          const wave = Math.sin(u * 9 + time * 1.12 + v * 2.3) * Math.cos(u * 5 - time * 0.72)
          const y = base + amp * ((v - 0.5) * 0.82 + wave * (1 + energy * 0.6 + beat * 0.15) - pulse * 0.54)
          c.fillRect(x, y, 1.65, 1.65)
        }
      }
    }
  }

  function move(e: PointerEvent) {
    pointerX = e.clientX
    pointerY = e.clientY
  }
  function leave() { pointerX = pointerY = -1000 }
  function visibility() {
    cancelAnimationFrame(frame)
    if (!document.hidden) frame = requestAnimationFrame(draw)
  }
  resize()
  visibility()
  window.addEventListener("resize", resize)
  window.addEventListener("pointermove", move, { passive: true })
  document.addEventListener("pointerleave", leave)
  document.addEventListener("visibilitychange", visibility)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener("resize", resize)
    window.removeEventListener("pointermove", move)
    document.removeEventListener("pointerleave", leave)
    document.removeEventListener("visibilitychange", visibility)
  }
}
