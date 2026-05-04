import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, Bell, Mail, ChevronDown, ChevronUp, 
  AlertCircle, Clock, Tag, Sparkles, Mic
} from 'lucide-react'
import { useStore } from '../store'
import * as chrono from 'chrono-node'

const priorityConfig = {
  high: { color: 'text-red-400', bg: 'bg-red-500/20', border: 'border-red-500/30', label: 'High' },
  medium: { color: 'text-amber-400', bg: 'bg-amber-500/20', border: 'border-amber-500/30', label: 'Medium' },
  low: { color: 'text-emerald-400', bg: 'bg-emerald-500/20', border: 'border-emerald-500/30', label: 'Low' }
}

export default function QuickAdd() {
  const { isQuickAddOpen, setQuickAddOpen, addReminder } = useStore()
  const [text, setText] = useState('')
  const [parsedDate, setParsedDate] = useState(null)
  const [priority, setPriority] = useState('medium')
  const [alarm, setAlarm] = useState(true)
  const [email, setEmail] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [category, setCategory] = useState('personal')
  const [showParsed, setShowParsed] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    if (isQuickAddOpen) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isQuickAddOpen])

  // Parse natural language as user types
  useEffect(() => {
    if (text.length > 3) {
      const result = chrono.parseDate(text, new Date(), { forwardDate: true })
      if (result) {
        setParsedDate(result)
        setShowParsed(true)
      } else {
        setShowParsed(false)
      }
    } else {
      setShowParsed(false)
    }
  }, [text])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!text.trim()) return

    const finalDate = parsedDate || new Date(Date.now() + 3600000) // Default 1 hour

    addReminder({
      text: text.replace(chrono.parse(text)[0]?.text || '', '').trim() || text,
      date: finalDate.toISOString(),
      priority,
      alarm,
      email,
      category
    })

    // Reset
    setText('')
    setParsedDate(null)
    setPriority('medium')
    setAlarm(true)
    setEmail(false)
    setExpanded(false)
    setShowParsed(false)
    setQuickAddOpen(false)
  }

  const quickPresets = [
    { label: 'Tomorrow 9am', icon: '🌅' },
    { label: 'Next Monday 5pm', icon: '📅' },
    { label: 'In 2 hours', icon: '⏰' },
    { label: 'Friday 3pm', icon: '🎯' }
  ]

  return (
    <AnimatePresence>
      {isQuickAddOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setQuickAddOpen(false)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          {/* Modal */}
          <motion.div
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-lg glass-card-strong rounded-3xl p-6 sm:p-8 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Glow effect */}
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl" />

            {/* Header */}
            <div className="flex items-center justify-between mb-6 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">Quick Add</h2>
                  <p className="text-xs text-white/50">Type naturally, we handle the rest</p>
                </div>
              </div>
              <button 
                onClick={() => setQuickAddOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
              >
                <X className="w-4 h-4 text-white/70" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="relative z-10">
              {/* Smart Input */}
              <div className="relative mb-4">
                <input
                  ref={inputRef}
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="e.g., Meet John next Monday at 5pm"
                  className="w-full glass-input rounded-2xl px-5 py-4 pr-12 text-white placeholder-white/30 text-base outline-none"
                />
                <button 
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                >
                  <Mic className="w-4 h-4 text-white/50" />
                </button>
              </div>

              {/* Parsed Result */}
              <AnimatePresence>
                {showParsed && parsedDate && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden mb-4"
                  >
                    <div className="glass-card rounded-xl p-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                        <Clock className="w-4 h-4 text-emerald-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-white/80">
                          Detected: <span className="text-emerald-400 font-medium">{parsedDate.toLocaleString('en-US', { 
                            weekday: 'short', 
                            month: 'short', 
                            day: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit'
                          })}</span>
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Quick Presets */}
              <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
                {quickPresets.map((preset, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      const result = chrono.parseDate(preset.label, new Date(), { forwardDate: true })
                      if (result) {
                        setParsedDate(result)
                        setShowParsed(true)
                        setText(prev => prev + (prev ? ' ' : '') + preset.label)
                      }
                    }}
                    className="flex-shrink-0 glass-card rounded-xl px-3 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 transition-all flex items-center gap-2"
                  >
                    <span>{preset.icon}</span>
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Core Controls */}
              <div className="flex items-center gap-3 mb-4">
                {/* Priority */}
                <div className="flex-1">
                  <div className="flex gap-1">
                    {Object.entries(priorityConfig).map(([key, config]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setPriority(key)}
                        className={`flex-1 rounded-xl py-2 text-xs font-medium transition-all ${
                          priority === key 
                            ? `${config.bg} ${config.color} ${config.border} border` 
                            : 'text-white/40 hover:text-white/60'
                        }`}
                      >
                        {config.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Toggles */}
                <button
                  type="button"
                  onClick={() => setAlarm(!alarm)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    alarm ? 'bg-indigo-500/30 text-indigo-400' : 'bg-white/5 text-white/30'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setEmail(!email)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    email ? 'bg-indigo-500/30 text-indigo-400' : 'bg-white/5 text-white/30'
                  }`}
                >
                  <Mail className="w-4 h-4" />
                </button>
              </div>

              {/* Expand for more */}
              <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="flex items-center gap-2 text-sm text-white/40 hover:text-white/60 mb-4 transition-colors"
              >
                {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                {expanded ? 'Less options' : 'More options'}
              </button>

              <AnimatePresence>
                {expanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden mb-4"
                  >
                    <div className="space-y-3">
                      {/* Category */}
                      <div className="flex items-center gap-3">
                        <Tag className="w-4 h-4 text-white/40" />
                        <div className="flex gap-2">
                          {['personal', 'work', 'health', 'finance'].map(cat => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setCategory(cat)}
                              className={`px-3 py-1.5 rounded-lg text-xs capitalize transition-all ${
                                category === cat 
                                  ? 'bg-indigo-500/30 text-indigo-300' 
                                  : 'bg-white/5 text-white/40 hover:text-white/60'
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Manual Date Picker (fallback) */}
                      <div className="flex items-center gap-3">
                        <Clock className="w-4 h-4 text-white/40" />
                        <input
                          type="datetime-local"
                          onChange={(e) => {
                            if (e.target.value) {
                              setParsedDate(new Date(e.target.value))
                              setShowParsed(true)
                            }
                          }}
                          className="flex-1 glass-input rounded-xl px-3 py-2 text-sm text-white outline-none"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit */}
              <button
                type="submit"
                disabled={!text.trim()}
                className="w-full btn-primary rounded-2xl py-4 text-white font-semibold text-base disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Create Reminder
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}