"use client"

import { useState, useCallback } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Starfield } from "@/components/starfield"
import { Particles } from "@/components/particles"
import { LoginScreen } from "@/components/login-screen"
import { Dashboard } from "@/components/dashboard"

type Screen = "login" | "transition-to-dash" | "dashboard" | "transition-to-login"

export default function Home() {
  const [lampOn, setLampOn] = useState(false)
  const [screen, setScreen] = useState<Screen>("login")

  const handleToggleLamp = useCallback(() => {
    setLampOn((prev) => !prev)
  }, [])

  // Login -> Dashboard cinematic transition
  const handleSignIn = useCallback(() => {
    setScreen("transition-to-dash")
    setTimeout(() => {
      setScreen("dashboard")
    }, 1400)
  }, [])

  // Dashboard -> Login cinematic logout
  const handleLogout = useCallback(() => {
    setScreen("transition-to-login")
    setTimeout(() => {
      setLampOn(false)
      setScreen("login")
    }, 1600)
  }, [])

  const isDashboard = screen === "dashboard" || screen === "transition-to-dash"

  return (
    <main className="relative min-h-screen bg-[#0a0a1a] overflow-hidden">
      {/* Starfield with aurora on login, plain on dashboard */}
      <Starfield
        intensity={isDashboard ? 1.6 : 1}
        showAurora={screen === "login" || screen === "transition-to-login"}
      />

      {/* Particles only on login */}
      {(screen === "login" || screen === "transition-to-login") && (
        <Particles lampOn={lampOn} />
      )}

      {/* Ambient top gradient */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 50% 0%, rgba(79,172,254,0.05) 0%, rgba(0,0,0,0) 60%)",
          zIndex: 0,
        }}
        aria-hidden="true"
      />

      {/* ===== SIGN IN TRANSITION: Camera flash + particle explosion ===== */}
      <AnimatePresence>
        {screen === "transition-to-dash" && (
          <motion.div
            className="fixed inset-0 z-50 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* White camera flash */}
            <motion.div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.95) 0%, rgba(79,172,254,0.4) 40%, rgba(10,10,26,1) 75%)",
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0.8, 0] }}
              transition={{ duration: 1.4, times: [0, 0.15, 0.4, 1], ease: "easeOut" }}
            />

            {/* Explosion particles */}
            {Array.from({ length: 40 }).map((_, i) => {
              const angle = (i / 40) * Math.PI * 2
              const dist = 250 + Math.random() * 500
              const size = Math.random() * 4 + 2
              const hue = Math.random() > 0.5 ? "79,172,254" : "0,242,254"
              return (
                <motion.div
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    left: "50%",
                    top: "50%",
                    width: size,
                    height: size,
                    backgroundColor: `rgba(${hue}, 0.9)`,
                    boxShadow: `0 0 ${size * 2}px rgba(${hue}, 0.6)`,
                  }}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{
                    x: Math.cos(angle) * dist,
                    y: Math.sin(angle) * dist,
                    opacity: 0,
                    scale: 0,
                  }}
                  transition={{ duration: 1.2, ease: "easeOut", delay: 0.1 }}
                />
              )
            })}

            {/* Zoom ring */}
            <motion.div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ border: "2px solid rgba(79,172,254,0.4)" }}
              initial={{ width: 0, height: 0, opacity: 1 }}
              animate={{ width: 2000, height: 2000, opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeOut", delay: 0.1 }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== LOGOUT TRANSITION: Screen tear + orbs fly to lamp ===== */}
      <AnimatePresence>
        {screen === "transition-to-login" && (
          <motion.div
            className="fixed inset-0 z-50 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Dark curtain with crimson tint */}
            <motion.div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 50% 50%, rgba(220,20,60,0.15) 0%, rgba(10,10,26,0.95) 60%)",
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.6, times: [0, 0.2, 0.6, 1] }}
            />

            {/* Light orbs converging to center (lamp position) */}
            {Array.from({ length: 24 }).map((_, i) => {
              const startAngle = (i / 24) * Math.PI * 2
              const startDist = 400 + Math.random() * 300
              const hue = i % 3 === 0 ? "255,190,118" : i % 3 === 1 ? "79,172,254" : "0,242,254"
              const size = Math.random() * 6 + 3
              return (
                <motion.div
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    left: "50%",
                    top: "40%",
                    width: size,
                    height: size,
                    backgroundColor: `rgba(${hue}, 0.8)`,
                    boxShadow: `0 0 ${size * 3}px rgba(${hue}, 0.5)`,
                  }}
                  initial={{
                    x: Math.cos(startAngle) * startDist,
                    y: Math.sin(startAngle) * startDist,
                    opacity: 0.8,
                    scale: 1,
                  }}
                  animate={{
                    x: 0,
                    y: 0,
                    opacity: [0.8, 1, 0],
                    scale: [1, 1.5, 0],
                  }}
                  transition={{
                    duration: 1.4,
                    ease: "easeIn",
                    delay: i * 0.02,
                  }}
                />
              )
            })}

            {/* Final flash at convergence point */}
            <motion.div
              className="absolute left-1/2 top-[40%] -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full"
              style={{
                backgroundColor: "rgba(255,190,118,0.9)",
                boxShadow: "0 0 40px rgba(255,190,118,0.6)",
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 3, 0], opacity: [0, 1, 0] }}
              transition={{ duration: 0.8, delay: 1 }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== SCREEN CONTENT ===== */}
      <AnimatePresence mode="wait">
        {(screen === "login" || screen === "transition-to-login") && (
          <LoginScreen
            key="login"
            lampOn={lampOn}
            onToggleLamp={handleToggleLamp}
            onSignIn={handleSignIn}
          />
        )}
        {(screen === "dashboard" || screen === "transition-to-dash") && screen === "dashboard" && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <Dashboard onLogout={handleLogout} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
