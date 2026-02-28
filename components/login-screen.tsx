"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Lamp } from "./lamp"
import { LoginForm } from "./login-form"

interface LoginScreenProps {
  lampOn: boolean
  onToggleLamp: () => void
  onSignIn: () => void
}

// Mouse-reactive floating orbs
function AmbientOrbs() {
  const [mouse, setMouse] = useState({ x: 0.5, y: 0.5 })

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      setMouse({
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      })
    }
    window.addEventListener("mousemove", handler)
    return () => window.removeEventListener("mousemove", handler)
  }, [])

  const orbs = [
    { size: 300, baseX: 15, baseY: 20, color: "79,172,254", parallax: 30, opacity: 0.04 },
    { size: 250, baseX: 80, baseY: 60, color: "0,242,254", parallax: -20, opacity: 0.035 },
    { size: 200, baseX: 60, baseY: 10, color: "123,44,191", parallax: 15, opacity: 0.03 },
    { size: 350, baseX: 30, baseY: 75, color: "255,190,118", parallax: -25, opacity: 0.025 },
  ]

  return (
    <>
      {orbs.map((orb, i) => (
        <motion.div
          key={i}
          className="fixed rounded-full pointer-events-none"
          style={{
            width: orb.size,
            height: orb.size,
            left: `${orb.baseX + (mouse.x - 0.5) * orb.parallax}%`,
            top: `${orb.baseY + (mouse.y - 0.5) * orb.parallax}%`,
            backgroundImage: `radial-gradient(circle, rgba(${orb.color}, ${orb.opacity}) 0%, rgba(0,0,0,0) 70%)`,
            filter: "blur(40px)",
          }}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 + i * 0.2, duration: 1.5 }}
          aria-hidden="true"
        />
      ))}
    </>
  )
}

// Letter-by-letter title animation
function AnimatedTitle() {
  const text = "Login Lamp"
  return (
    <motion.h1
      className="text-lg font-medium tracking-[0.3em] uppercase text-[#8888aa] mb-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3 }}
    >
      {text.split("").map((char, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: -15, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{
            delay: 0.4 + i * 0.06,
            duration: 0.4,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block"
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </motion.h1>
  )
}

export function LoginScreen({ lampOn, onToggleLamp, onSignIn }: LoginScreenProps) {
  return (
    <motion.div
      className="min-h-screen flex flex-col items-center justify-center relative z-10 px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1, filter: "blur(20px)" }}
      transition={{ duration: 0.6 }}
    >
      {/* Ambient mouse-reactive orbs */}
      <AmbientOrbs />

      {/* Title with letter-by-letter fade */}
      <AnimatedTitle />

      {/* Lamp drops from above */}
      <motion.div
        initial={{ opacity: 0, y: -120 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: 0.2,
          duration: 1,
          ease: [0.22, 1, 0.36, 1],
          y: { type: "spring", stiffness: 80, damping: 12, mass: 1.2 },
        }}
      >
        <Lamp isOn={lampOn} onClick={onToggleLamp} />
      </motion.div>

      {/* Spacer for light beam */}
      <div className="h-28" />

      {/* Login form or hint */}
      <AnimatePresence mode="wait">
        {lampOn ? (
          <LoginForm key="form" onSignIn={onSignIn} />
        ) : (
          <motion.p
            key="hint"
            className="text-[#555] text-sm tracking-wide"
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              textShadow: [
                "0 0 5px rgba(79,172,254,0)",
                "0 0 10px rgba(79,172,254,0.3)",
                "0 0 5px rgba(79,172,254,0)",
              ],
            }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 0.4 },
              textShadow: { duration: 3, repeat: Infinity },
            }}
          >
            Click the lamp to begin
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
