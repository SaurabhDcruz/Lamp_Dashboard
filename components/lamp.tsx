"use client"

import { useState, useRef } from "react"
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion"

interface LampProps {
  isOn: boolean
  onClick: () => void
}

export function Lamp({ isOn, onClick }: LampProps) {
  const [clickCount, setClickCount] = useState(0)
  const lampRef = useRef<HTMLButtonElement>(null)

  // 3D tilt on hover
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [8, -8]), { stiffness: 150, damping: 20 })
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), { stiffness: 150, damping: 20 })

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!lampRef.current) return
    const rect = lampRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    mouseX.set(x)
    mouseY.set(y)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  const handleClick = () => {
    setClickCount((p) => p + 1)
    onClick()
  }

  // Easter egg: 5 rapid clicks
  const easterEgg = clickCount >= 5

  return (
    <div className="relative flex flex-col items-center animate-sway">
      {/* Ambient glow behind lamp */}
      <motion.div
        className="absolute -top-20 w-80 h-80 rounded-full pointer-events-none"
        style={{
          backgroundImage: easterEgg
            ? "radial-gradient(circle, rgba(123,44,191,0.4) 0%, rgba(255,215,0,0.15) 50%, rgba(0,0,0,0) 70%)"
            : "radial-gradient(circle, rgba(255,190,118,0.4) 0%, rgba(243,156,18,0.15) 50%, rgba(0,0,0,0) 70%)",
        }}
        animate={{
          opacity: isOn ? 0.8 : 0,
          scale: isOn ? 1.3 : 0.6,
        }}
        transition={{ duration: 1, ease: "easeInOut" }}
        aria-hidden="true"
      />

      {/* Ceiling wire with chain links */}
      <div className="flex flex-col items-center">
        <div className="w-8 h-2 rounded-sm bg-gradient-to-b from-[#3a3a5a] to-[#4a4a6a]" />
        <div className="w-[2px] h-8 bg-gradient-to-b from-[#3a3a5a] to-[#5a5a7a]" />
        <div className="w-1 h-2 rounded-full bg-[#4a4a6a]" />
        <div className="w-[2px] h-6 bg-gradient-to-b from-[#4a4a6a] to-[#5a5a7a]" />
      </div>

      {/* Lamp body with 3D perspective */}
      <motion.button
        ref={lampRef}
        onClick={handleClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4facfe] rounded-full"
        style={{
          perspective: 800,
          rotateX,
          rotateY,
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.93 }}
        aria-label={isOn ? "Turn lamp off" : "Turn lamp on"}
      >
        <motion.div
          className="relative"
          animate={{
            filter: isOn
              ? "drop-shadow(0 0 30px rgba(255,190,118,0.7)) drop-shadow(0 0 60px rgba(243,156,18,0.3))"
              : "drop-shadow(0 0 5px rgba(79,172,254,0.2))",
          }}
          transition={{ duration: 0.6 }}
        >
          <svg width="140" height="100" viewBox="0 0 140 100">
            <defs>
              <linearGradient id="shade-on" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={easterEgg ? "#7B2CBF" : "#f39c12"} />
                <stop offset="50%" stopColor={easterEgg ? "#9B59B6" : "#e67e22"} />
                <stop offset="100%" stopColor={easterEgg ? "#FFD700" : "#ffbe76"} />
              </linearGradient>
              <linearGradient id="shade-off" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2a2a4a" />
                <stop offset="100%" stopColor="#3a3a5a" />
              </linearGradient>
              <filter id="inner-glow">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              <radialGradient id="bulb-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={easterEgg ? "#FFD700" : "#ffeaa7"} />
                <stop offset="100%" stopColor={easterEgg ? "#7B2CBF" : "#f39c12"} />
              </radialGradient>
            </defs>

            {/* Shade with inner glow */}
            <path
              d="M45 5 L95 5 L115 85 L25 85 Z"
              fill={isOn ? "url(#shade-on)" : "url(#shade-off)"}
              stroke={isOn ? (easterEgg ? "#FFD700" : "#ffbe76") : "#4a4a6a"}
              strokeWidth="1.5"
              filter={isOn ? "url(#inner-glow)" : undefined}
            />

            {/* Top cap */}
            <rect x="50" y="0" width="40" height="10" rx="4" fill={isOn ? (easterEgg ? "#9B59B6" : "#e67e22") : "#3a3a5a"} />

            {/* Decorative ring */}
            <ellipse cx="70" cy="85" rx="45" ry="4" fill={isOn ? "rgba(255,190,118,0.3)" : "rgba(60,60,90,0.5)"} />
          </svg>

          {/* Realistic light beam cone */}
          <motion.div
            className="absolute left-1/2 -translate-x-1/2"
            style={{
              bottom: 0,
              width: 0,
              height: 0,
              borderLeft: "100px solid rgba(0,0,0,0)",
              borderRight: "100px solid rgba(0,0,0,0)",
              borderTop: isOn ? `250px solid rgba(255,190,118,${easterEgg ? 0.04 : 0.06})` : "250px solid rgba(0,0,0,0)",
            }}
            animate={{ opacity: isOn ? 1 : 0 }}
            transition={{ duration: 0.6 }}
            aria-hidden="true"
          />

          {/* Additional soft light rays */}
          {isOn && (
            <>
              <motion.div
                className="absolute left-1/2 -translate-x-1/2"
                style={{
                  bottom: 10,
                  width: 0,
                  height: 0,
                  borderLeft: "60px solid rgba(0,0,0,0)",
                  borderRight: "60px solid rgba(0,0,0,0)",
                  borderTop: "180px solid rgba(255,210,150,0.04)",
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                aria-hidden="true"
              />
            </>
          )}
        </motion.div>

        {/* Bulb */}
        <motion.div
          className="absolute left-1/2 -translate-x-1/2 w-5 h-6 rounded-full"
          style={{ bottom: 12 }}
          animate={{
            backgroundColor: isOn ? (easterEgg ? "#FFD700" : "#ffeaa7") : "#4a4a6a",
            boxShadow: isOn
              ? easterEgg
                ? "0 0 25px rgba(255,215,0,0.9), 0 0 50px rgba(123,44,191,0.5), 0 0 80px rgba(255,215,0,0.3)"
                : "0 0 25px rgba(255,234,167,0.9), 0 0 50px rgba(255,190,118,0.5), 0 0 80px rgba(243,156,18,0.3)"
              : "0 0 0px rgba(0,0,0,0)",
          }}
          transition={{ duration: 0.4 }}
          aria-hidden="true"
        />
      </motion.button>

      {/* Ripple effect on toggle */}
      {isOn && (
        <motion.div
          key={`ripple-${clickCount}`}
          className="absolute top-12 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full"
          style={{
            border: `2px solid ${easterEgg ? "#FFD700" : "#ffbe76"}`,
          }}
          initial={{ scale: 0, opacity: 0.7 }}
          animate={{ scale: 8, opacity: 0 }}
          transition={{ duration: 1.8, ease: "easeOut" }}
          aria-hidden="true"
        />
      )}

      {/* Screen-wide ripple */}
      <motion.div
        key={`screen-ripple-${clickCount}`}
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 40%, rgba(255,190,118,0.08) 0%, rgba(0,0,0,0) 50%)`,
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: isOn ? [0, 0.8, 0] : 0 }}
        transition={{ duration: 1.5 }}
        aria-hidden="true"
      />
    </div>
  )
}
