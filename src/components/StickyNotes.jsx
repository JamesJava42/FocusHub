import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, GripVertical } from 'lucide-react'
import { useStore } from '../store'

const noteColors = {
  yellow: 'from-amber-400/90 to-yellow-500/90',
  pink: 'from-pink-400/90 to-rose-500/90',
  blue: 'from-sky-400/90 to-blue-500/90',
  green: 'from-emerald-400/90 to-teal-500/90',
  purple: 'from-violet-400/90 to-purple-500/90'
}

export default function StickyNotes() {
  const { stickyNotes, addStickyNote, deleteStickyNote } = useStore()
  const [isAdding, setIsAdding] = useState(false)
  const [newNote, setNewNote] = useState('')
  const [selectedColor, setSelectedColor] = useState('yellow')

  const handleAdd = () => {
    if (!newNote.trim()) return
    addStickyNote({
      text: newNote,
      color: selectedColor,
      position: { x: Math.random() * 100, y: Math.random() * 50 }
    })
    setNewNote('')
    setIsAdding(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Sticky Notes</h3>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="w-8 h-8 rounded-xl glass-card flex items-center justify-center hover:bg-white/10 transition-colors"
        >
          <Plus className="w-4 h-4 text-white/60" />
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="glass-card rounded-2xl p-4 space-y-3">
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Jot something down..."
                className="w-full glass-input rounded-xl p-3 text-sm text-white placeholder-white/30 outline-none resize-none h-20"
              />
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  {Object.entries(noteColors).map(([color, gradient]) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`w-6 h-6 rounded-full bg-gradient-to-br ${gradient} ${
                        selectedColor === color ? 'ring-2 ring-white/50 scale-110' : ''
                      } transition-all`}
                    />
                  ))}
                </div>
                <button
                  onClick={handleAdd}
                  className="btn-primary px-4 py-2 rounded-xl text-sm text-white font-medium"
                >
                  Add Note
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 gap-3">
        <AnimatePresence>
          {stickyNotes.map((note, i) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
              animate={{ opacity: 1, scale: 1, rotate: (i % 2 === 0 ? -1 : 1) }}
              exit={{ opacity: 0, scale: 0.8 }}
              whileHover={{ rotate: 0, scale: 1.02, zIndex: 10 }}
              className={`relative rounded-2xl p-4 bg-gradient-to-br ${noteColors[note.color]} shadow-lg cursor-pointer group`}
              style={{
                boxShadow: '2px 2px 15px rgba(0,0,0,0.3), inset 0 -2px 5px rgba(0,0,0,0.1)'
              }}
            >
              <button
                onClick={() => deleteStickyNote(note.id)}
                className="absolute top-2 right-2 w-5 h-5 rounded-full bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3 text-white/80" />
              </button>
              <p className="text-sm text-black/80 font-medium leading-relaxed pr-4">
                {note.text}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}