"use client"

import { useEffect, useRef, useCallback } from "react"

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  opacity: number
  life: number
  maxLife: number
  color: string
}

interface ParticlesProps {
  lampOn: boolean
  lampX?: number
  lampY?: number
}

const WARM_COLORS = [
  "255, 190, 118",
  "243, 156, 18",
  "255, 165, 50",
  "255, 210, 130",
]

const COOL_COLORS = [
  "79, 172, 254",
  "0, 242, 254",
  "100, 140, 200",
]

export function Particles({ lampOn, lampX = 0.5, lampY = 0.4 }: ParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const animFrameRef = useRef<number>(0)

  const spawnParticle = useCallback(
    (w: number, h: number) => {
      const colors = lampOn ? WARM_COLORS : COOL_COLORS
      const cx = w * lampX
      const cy = h * lampY
      const angle = Math.random() * Math.PI * 2
      const dist = Math.random() * 80 + 20

      return {
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        vx: (Math.random() - 0.5) * 0.8,
        vy: -Math.random() * 0.5 - 0.2,
        size: Math.random() * 3 + 1,
        opacity: Math.random() * 0.8 + 0.2,
        life: 0,
        maxLife: Math.random() * 120 + 60,
        color: colors[Math.floor(Math.random() * colors.length)],
      } as Particle
    },
    [lampOn, lampX, lampY]
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener("resize", resize)

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Spawn new particles
      if (particlesRef.current.length < (lampOn ? 50 : 15)) {
        particlesRef.current.push(spawnParticle(canvas.width, canvas.height))
      }

      // Update and draw
      particlesRef.current = particlesRef.current.filter((p) => {
        p.life++
        if (p.life > p.maxLife) return false

        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.99
        p.vy *= 0.99

        const lifeRatio = p.life / p.maxLife
        const alpha = p.opacity * (1 - lifeRatio)

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * (1 - lifeRatio * 0.5), 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${p.color}, ${alpha})`
        ctx.fill()

        // Glow
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${p.color}, ${alpha * 0.15})`
        ctx.fill()

        return true
      })

      animFrameRef.current = requestAnimationFrame(animate)
    }
    animate()

    return () => {
      window.removeEventListener("resize", resize)
      cancelAnimationFrame(animFrameRef.current)
    }
  }, [lampOn, spawnParticle])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 1 }}
      aria-hidden="true"
    />
  )
}
