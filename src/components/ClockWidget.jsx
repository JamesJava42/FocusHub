import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Clock, Calendar } from 'lucide-react'

export default function ClockWidget() {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const hours = time.getHours()
  const minutes = time.getMinutes()
  const seconds = time.getSeconds()

  const hourDeg = (hours % 12) * 30 + minutes * 0.5
  const minuteDeg = minutes * 6
  const secondDeg = seconds * 6

  const greeting = hours < 12 ? 'Good morning' : hours < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="glass-card-strong rounded-3xl p-6 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl" />

      <div className="relative z-10 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-sm text-white/50">{greeting}</p>
          <h2 className="text-3xl font-bold text-white tabular-nums">
            {hours.toString().padStart(2, '0')}:
            {minutes.toString().padStart(2, '0')}
            <span className="text-lg text-white/40 ml-1">
              {seconds.toString().padStart(2, '0')}
            </span>
          </h2>
          <p className="text-sm text-white/40 flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5" />
            {time.toLocaleDateString('en-US', { 
              weekday: 'long', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>

        {/* Analog clock */}
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-full border-2 border-white/10" />

          {/* Hour markers */}
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute w-0.5 h-1.5 bg-white/20 rounded-full"
              style={{
                top: '4px',
                left: '50%',
                transform: `translateX(-50%) rotate(${i * 30}deg)`,
                transformOrigin: '50% 36px'
              }}
            />
          ))}

          {/* Hands */}
          <motion.div
            className="absolute top-1/2 left-1/2 w-0.5 h-6 bg-white/60 rounded-full origin-bottom"
            style={{
              transform: `translate(-50%, -100%) rotate(${hourDeg}deg)`
            }}
          />
          <motion.div
            className="absolute top-1/2 left-1/2 w-0.5 h-7 bg-white/40 rounded-full origin-bottom"
            style={{
              transform: `translate(-50%, -100%) rotate(${minuteDeg}deg)`
            }}
          />
          <motion.div
            className="absolute top-1/2 left-1/2 w-0.5 h-8 bg-indigo-400 rounded-full origin-bottom"
            style={{
              transform: `translate(-50%, -100%) rotate(${secondDeg}deg)`
            }}
          />

          {/* Center dot */}
          <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-white rounded-full -translate-x-1/2 -translate-y-1/2" />
        </div>
      </div>
    </div>
  )
}