'use client'

import { useEffect } from "react"
import { endIdleSession, keepAlive } from "@/app/login/actions"
import { IDLE_LIMIT_MS } from "@/utils/session"

const CHECK_EVERY_MS = 30_000
const PING_EVERY_MS = 5 * 60_000

/**
 * Middleware hanya bisa menghitung diam saat ada request. Komponen ini menutup dua celahnya:
 * tab yang dibiarkan terbuka tetap di-logout, dan mengetik lama tanpa request tidak dianggap diam.
 */
export function IdleLogout() {
  useEffect(() => {
    let lastActivity = Date.now()
    let lastPing = Date.now()
    const markActive = () => {
      lastActivity = Date.now()
    }
    const events = ["pointerdown", "keydown", "wheel", "touchstart"]
    events.forEach((name) => window.addEventListener(name, markActive, { passive: true }))

    // interval (bukan satu timeout) supaya laptop yang baru bangun dari sleep langsung diperiksa
    const timer = setInterval(() => {
      const now = Date.now()
      if (now - lastActivity > IDLE_LIMIT_MS) {
        clearInterval(timer)
        void endIdleSession()
      } else if (lastActivity > lastPing && now - lastPing > PING_EVERY_MS) {
        lastPing = now
        void keepAlive()
      }
    }, CHECK_EVERY_MS)

    return () => {
      clearInterval(timer)
      events.forEach((name) => window.removeEventListener(name, markActive))
    }
  }, [])

  return null
}
