"use client"

import { useEffect, useRef, useCallback } from "react"

interface Star {
  x: number
  y: number
  size: number
  speed: number
  opacity: number
  twinkleSpeed: number
  twinkleOffset: number
  color: [number, number, number]
}

interface AuroraBand {
  y: number
  amplitude: number
  frequency: number
  speed: number
  hue: number
  opacity: number
}

interface StarfieldProps {
  intensity?: number
  showAurora?: boolean
}

export function Starfield({ intensity = 1, showAurora = true }: StarfieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const starsRef = useRef<Star[]>([])
  const auroraRef = useRef<AuroraBand[]>([])
  const animFrameRef = useRef<number>(0)
  const timeRef = useRef(0)

  const initStars = useCallback(
    (width: number, height: number) => {
      const count = Math.floor(250 * intensity)
      const stars: Star[] = []
      const colors: [number, number, number][] = [
        [200, 220, 255],
        [180, 200, 255],
        [255, 240, 220],
        [220, 200, 255],
        [255, 220, 200],
      ]
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 2.5 + 0.3,
          speed: Math.random() * 0.3 + 0.03,
          opacity: Math.random() * 0.8 + 0.2,
          twinkleSpeed: Math.random() * 0.025 + 0.005,
          twinkleOffset: Math.random() * Math.PI * 2,
          color: colors[Math.floor(Math.random() * colors.length)],
        })
      }
      starsRef.current = stars
    },
    [intensity]
  )

  const initAurora = useCallback((height: number) => {
    const bands: AuroraBand[] = []
    for (let i = 0; i < 5; i++) {
      bands.push({
        y: height * 0.15 + i * height * 0.06,
        amplitude: 30 + Math.random() * 40,
        frequency: 0.002 + Math.random() * 0.003,
        speed: 0.0005 + Math.random() * 0.001,
        hue: 160 + i * 25 + Math.random() * 20,
        opacity: 0.04 + Math.random() * 0.04,
      })
    }
    auroraRef.current = bands
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      initStars(canvas.width, canvas.height)
      if (showAurora) initAurora(canvas.height)
    }
    resize()
    window.addEventListener("resize", resize)

    const animate = () => {
      timeRef.current += 1
      const t = timeRef.current
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw aurora borealis bands
      if (showAurora) {
        for (const band of auroraRef.current) {
          ctx.beginPath()
          ctx.moveTo(0, band.y)
          for (let x = 0; x <= canvas.width; x += 4) {
            const wave = Math.sin(x * band.frequency + t * band.speed) * band.amplitude
            const wave2 = Math.sin(x * band.frequency * 1.5 + t * band.speed * 0.7) * band.amplitude * 0.5
            ctx.lineTo(x, band.y + wave + wave2)
          }
          ctx.lineTo(canvas.width, canvas.height)
          ctx.lineTo(0, canvas.height)
          ctx.closePath()

          const grad = ctx.createLinearGradient(0, band.y - band.amplitude, 0, band.y + band.amplitude + 200)
          const pulseOpacity = band.opacity * (0.7 + 0.3 * Math.sin(t * 0.005 + band.hue))
          grad.addColorStop(0, `hsla(${band.hue}, 80%, 60%, ${pulseOpacity})`)
          grad.addColorStop(0.3, `hsla(${band.hue + 20}, 70%, 50%, ${pulseOpacity * 0.5})`)
          grad.addColorStop(1, `hsla(${band.hue}, 80%, 40%, 0)`)
          ctx.fillStyle = grad
          ctx.fill()
        }
      }

      // Draw stars
      for (const star of starsRef.current) {
        const twinkle = Math.sin(t * star.twinkleSpeed + star.twinkleOffset) * 0.5 + 0.5
        const alpha = star.opacity * twinkle
        const [r, g, b] = star.color

        ctx.beginPath()
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`
        ctx.fill()

        // Glow for larger stars
        if (star.size > 1.4) {
          ctx.beginPath()
          ctx.arc(star.x, star.y, star.size * 3, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.08})`
          ctx.fill()
        }

        // Cross-hairs for very bright stars
        if (star.size > 2 && alpha > 0.6) {
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.15})`
          ctx.lineWidth = 0.5
          ctx.beginPath()
          ctx.moveTo(star.x - star.size * 4, star.y)
          ctx.lineTo(star.x + star.size * 4, star.y)
          ctx.moveTo(star.x, star.y - star.size * 4)
          ctx.lineTo(star.x, star.y + star.size * 4)
          ctx.stroke()
        }

        star.y -= star.speed
        if (star.y < -5) {
          star.y = canvas.height + 5
          star.x = Math.random() * canvas.width
        }
      }

      animFrameRef.current = requestAnimationFrame(animate)
    }
    animate()

    return () => {
      window.removeEventListener("resize", resize)
      cancelAnimationFrame(animFrameRef.current)
    }
  }, [initStars, initAurora, showAurora])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    />
  )
}
