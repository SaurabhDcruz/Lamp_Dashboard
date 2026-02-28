"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion"

interface LoginFormProps {
  onSignIn: () => void
}

export function LoginForm({ onSignIn }: LoginFormProps) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [typedText, setTypedText] = useState("")
  const [isTyping, setIsTyping] = useState(true)
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const fullText = "Welcome"

  // Magnetic button
  const buttonRef = useRef<HTMLButtonElement>(null)
  const buttonX = useMotionValue(0)
  const buttonY = useMotionValue(0)
  const springX = useSpring(buttonX, { stiffness: 200, damping: 15 })
  const springY = useSpring(buttonY, { stiffness: 200, damping: 15 })

  const handleButtonMouseMove = (e: React.MouseEvent) => {
    if (!buttonRef.current) return
    const rect = buttonRef.current.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = (e.clientX - cx) * 0.15
    const dy = (e.clientY - cy) * 0.15
    buttonX.set(dx)
    buttonY.set(dy)
  }

  const handleButtonMouseLeave = () => {
    buttonX.set(0)
    buttonY.set(0)
  }

  // Typewriter effect
  useEffect(() => {
    if (!isTyping) return
    let i = 0
    const interval = setInterval(() => {
      if (i < fullText.length) {
        setTypedText(fullText.slice(0, i + 1))
        i++
      } else {
        setIsTyping(false)
        clearInterval(interval)
      }
    }, 100)
    return () => clearInterval(interval)
  }, [isTyping])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSignIn()
  }

  // Liquid fill percentage per input
  const usernameFill = Math.min((username.length / 15) * 100, 100)
  const passwordFill = Math.min((password.length / 12) * 100, 100)

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.85, filter: "blur(12px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -30, scale: 0.9, filter: "blur(8px)" }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="glass-card rounded-2xl p-8 w-full max-w-sm relative overflow-hidden"
    >
      {/* Animated gradient border overlay */}
      <motion.div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{
          background:
            "linear-gradient(135deg, rgba(79,172,254,0.3), rgba(0,242,254,0.1), rgba(255,190,118,0.2), rgba(123,44,191,0.15), rgba(79,172,254,0.3))",
          backgroundSize: "400% 400%",
          WebkitMaskImage: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          padding: "1px",
          borderRadius: "1rem",
        }}
        animate={{
          backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        aria-hidden="true"
      />

      <div className="relative z-10">
        {/* Typewriter heading */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-[#e8e8f0] text-glow-warm">
            {typedText}
            <AnimatePresence>
              {isTyping && (
                <motion.span
                  className="inline-block w-[3px] h-7 bg-[#4facfe] ml-1 align-middle rounded-sm"
                  animate={{ opacity: [0, 1] }}
                  transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse" }}
                />
              )}
            </AnimatePresence>
          </h2>
          <motion.p
            className="text-sm text-[#8888aa] mt-3"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            {"Enter your credentials to continue"}
          </motion.p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Username with liquid fill + floating label */}
          <div className="flex flex-col gap-1.5 relative">
            <motion.label
              htmlFor="username"
              className="text-xs uppercase tracking-widest absolute left-4 pointer-events-none"
              animate={{
                y: focusedField === "username" || username ? -24 : 14,
                scale: focusedField === "username" || username ? 0.85 : 1,
                color: focusedField === "username" ? "#4facfe" : "#8888aa",
              }}
              transition={{ duration: 0.2 }}
            >
              Username
            </motion.label>
            <div className="relative overflow-hidden rounded-lg">
              {/* Liquid fill background */}
              <motion.div
                className="absolute bottom-0 left-0 right-0 pointer-events-none rounded-lg"
                style={{
                  backgroundImage: "linear-gradient(to right, rgba(79,172,254,0.1), rgba(0,242,254,0.08))",
                }}
                animate={{ height: `${usernameFill}%` }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                aria-hidden="true"
              />
              <motion.input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onFocus={() => setFocusedField("username")}
                onBlur={() => setFocusedField(null)}
                className="w-full px-4 py-3.5 rounded-lg bg-[#0a0a1a]/80 border border-[#2a2a4a] text-[#e8e8f0] text-sm focus:outline-none transition-all duration-300 relative z-10"
                whileFocus={{
                  boxShadow:
                    "0 0 0 2px rgba(79,172,254,0.3), 0 0 25px rgba(79,172,254,0.15)",
                  borderColor: "#4facfe",
                }}
              />
            </div>
          </div>

          {/* Password with liquid fill + floating label */}
          <div className="flex flex-col gap-1.5 relative">
            <motion.label
              htmlFor="password"
              className="text-xs uppercase tracking-widest absolute left-4 pointer-events-none"
              animate={{
                y: focusedField === "password" || password ? -24 : 14,
                scale: focusedField === "password" || password ? 0.85 : 1,
                color: focusedField === "password" ? "#4facfe" : "#8888aa",
              }}
              transition={{ duration: 0.2 }}
            >
              Password
            </motion.label>
            <div className="relative overflow-hidden rounded-lg">
              <motion.div
                className="absolute bottom-0 left-0 right-0 pointer-events-none rounded-lg"
                style={{
                  backgroundImage: "linear-gradient(to right, rgba(79,172,254,0.1), rgba(0,242,254,0.08))",
                }}
                animate={{ height: `${passwordFill}%` }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                aria-hidden="true"
              />
              <motion.input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocusedField("password")}
                onBlur={() => setFocusedField(null)}
                className="w-full px-4 py-3.5 rounded-lg bg-[#0a0a1a]/80 border border-[#2a2a4a] text-[#e8e8f0] text-sm focus:outline-none transition-all duration-300 relative z-10"
                whileFocus={{
                  boxShadow:
                    "0 0 0 2px rgba(79,172,254,0.3), 0 0 25px rgba(79,172,254,0.15)",
                  borderColor: "#4facfe",
                }}
              />
            </div>
          </div>

          {/* Magnetic Sign In button with ripple */}
          <motion.button
            ref={buttonRef}
            type="submit"
            className="w-full py-3.5 rounded-lg font-semibold text-sm tracking-wide relative overflow-hidden cursor-pointer bg-gradient-to-r from-[#4facfe] to-[#00f2fe] text-[#0a0a1a]"
            style={{ x: springX, y: springY }}
            onMouseMove={handleButtonMouseMove}
            onMouseLeave={handleButtonMouseLeave}
            whileHover={{ scale: 1.02, boxShadow: "0 0 40px rgba(79,172,254,0.5)" }}
            whileTap={{ scale: 0.96 }}
          >
            <span className="relative z-10 font-bold">Sign In</span>
            {/* Shimmer sweep */}
            <motion.div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "linear-gradient(105deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.25) 50%, rgba(255,255,255,0) 70%)",
                backgroundSize: "200% 100%",
              }}
              animate={{ backgroundPosition: ["-100% 0", "200% 0"] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", repeatDelay: 1 }}
            />
          </motion.button>
        </form>
      </div>
    </motion.div>
  )
}
