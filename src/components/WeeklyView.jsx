import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ChevronLeft, ChevronRight, Bell, Mail, Check, Trash2, 
  Expand, MoreHorizontal, AlertTriangle, Clock
} from 'lucide-react'
import { useStore } from '../store'
import { format, addDays, startOfWeek, isSameDay, isToday } from 'date-fns'

const priorityStyles = {
  high: {
    border: 'border-l-red-500',
    glow: 'shadow-[0_0_20px_rgba(239,68,68,0.15)]',
    badge: 'bg-red-500/20 text-red-400',
    icon: <AlertTriangle className="w-3 h-3 text-red-400" />
  },
  medium: {
    border: 'border-l-amber-500',
    glow: 'shadow-[0_0_15px_rgba(245,158,11,0.1)]',
    badge: 'bg-amber-500/20 text-amber-400',
    icon: <Clock className="w-3 h-3 text-amber-400" />
  },
  low: {
    border: 'border-l-emerald-500',
    glow: '',
    badge: 'bg-emerald-500/20 text-emerald-400',
    icon: <Clock className="w-3 h-3 text-emerald-400" />
  }
}

export default function WeeklyView() {
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const { reminders, toggleComplete, deleteReminder, toggleExpand, getRemindersForDay } = useStore()
  const [selectedDay, setSelectedDay] = useState(new Date())

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 })
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const selectedDayReminders = useMemo(() => 
    getRemindersForDay(selectedDay),
    [selectedDay, reminders, getRemindersForDay]
  )

  const getDayStats = (day) => {
    const dayReminders = getRemindersForDay(day)
    const total = dayReminders.length
    const completed = dayReminders.filter(r => r.completed).length
    const highPriority = dayReminders.filter(r => r.priority === 'high' && !r.completed).length
    return { total, completed, highPriority }
  }

  return (
    <div className="space-y-6">
      {/* Week Navigator */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-semibold text-white">
            {format(weekStart, 'MMMM yyyy')}
          </h2>
          <div className="flex gap-1">
            <button 
              onClick={() => setCurrentWeek(addDays(currentWeek, -7))}
              className="w-8 h-8 rounded-xl glass-card flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <ChevronLeft className="w-4 h-4 text-white/60" />
            </button>
            <button 
              onClick={() => setCurrentWeek(new Date())}
              className="px-3 h-8 rounded-xl glass-card flex items-center justify-center text-xs text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            >
              Today
            </button>
            <button 
              onClick={() => setCurrentWeek(addDays(currentWeek, 7))}
              className="w-8 h-8 rounded-xl glass-card flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <ChevronRight className="w-4 h-4 text-white/60" />
            </button>
          </div>
        </div>

        <div className="text-sm text-white/40">
          {selectedDayReminders.filter(r => !r.completed).length} pending
        </div>
      </div>

      {/* Days Strip */}
      <div className="grid grid-cols-7 gap-2">
        {weekDays.map((day, i) => {
          const stats = getDayStats(day)
          const isSelected = isSameDay(day, selectedDay)
          const isTodayDate = isToday(day)

          return (
            <motion.button
              key={i}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedDay(day)}
              className={`relative rounded-2xl p-3 transition-all ${
                isSelected 
                  ? 'glass-card-strong' 
                  : 'glass-card hover:bg-white/10'
              }`}
            >
              <div className="text-center space-y-1">
                <p className={`text-xs ${isTodayDate ? 'text-indigo-400 font-semibold' : 'text-white/40'}`}>
                  {format(day, 'EEE')}
                </p>
                <p className={`text-lg font-semibold ${isTodayDate ? 'text-indigo-400' : 'text-white'}`}>
                  {format(day, 'd')}
                </p>

                {/* Indicators */}
                <div className="flex justify-center gap-1 pt-1">
                  {stats.highPriority > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  )}
                  {stats.total - stats.completed > 0 && stats.highPriority === 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white/30" />
                  )}
                  {stats.completed > 0 && stats.completed === stats.total && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  )}
                </div>
              </div>

              {isTodayDate && (
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-indigo-400" />
              )}
            </motion.button>
          )
        })}
      </div>

      {/* Selected Day Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">
            {isToday(selectedDay) ? 'Today' : format(selectedDay, 'EEEE, MMM d')}
          </h3>
          <p className="text-sm text-white/40">
            {selectedDayReminders.length} reminders
          </p>
        </div>
      </div>

      {/* Reminder Cards */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {selectedDayReminders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card rounded-2xl p-8 text-center"
            >
              <p className="text-white/30 text-sm">No reminders for this day</p>
              <p className="text-white/20 text-xs mt-1">Tap + to add one</p>
            </motion.div>
          ) : (
            selectedDayReminders.map((reminder) => {
              const style = priorityStyles[reminder.priority]
              const isOverdue = new Date(reminder.date) < new Date() && !reminder.completed

              return (
                <motion.div
                  key={reminder.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  className={`glass-card rounded-2xl overflow-hidden transition-all ${
                    style.border + ' border-l-[3px]' + ' ' + style.glow
                  } ${reminder.completed ? 'opacity-50' : ''}`}
                >
                  <div className="p-4">
                    <div className="flex items-start gap-3">
                      {/* Checkbox */}
                      <button
                        onClick={() => toggleComplete(reminder.id)}
                        className={`mt-0.5 w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-all ${
                          reminder.completed 
                            ? 'bg-emerald-500 border-emerald-500' 
                            : 'border-white/30 hover:border-white/50'
                        }`}
                      >
                        {reminder.completed && <Check className="w-3 h-3 text-white" />}
                      </button>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className={`text-sm font-medium truncate ${
                            reminder.completed ? 'line-through text-white/40' : 'text-white'
                          }`}>
                            {reminder.text}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs ${style.badge}`}>
                            {style.icon}
                            {reminder.priority}
                          </span>

                          <span className={`text-xs flex items-center gap-1 ${
                            isOverdue ? 'text-red-400' : 'text-white/40'
                          }`}>
                            <Clock className="w-3 h-3" />
                            {format(new Date(reminder.date), 'h:mm a')}
                            {isOverdue && ' (overdue)'}
                          </span>

                          {reminder.alarm && (
                            <Bell className="w-3 h-3 text-white/30" />
                          )}
                          {reminder.email && (
                            <Mail className="w-3 h-3 text-white/30" />
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => toggleExpand(reminder.id)}
                          className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors"
                        >
                          <Expand className="w-3.5 h-3.5 text-white/40" />
                        </button>
                        <button
                          onClick={() => deleteReminder(reminder.id)}
                          className="w-7 h-7 rounded-lg hover:bg-red-500/20 flex items-center justify-center transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-white/40 hover:text-red-400" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  <AnimatePresence>
                    {reminder.expanded && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 pt-0 border-t border-white/5">
                          <div className="pt-3 space-y-2 text-sm text-white/50">
                            <div className="flex justify-between">
                              <span>Category</span>
                              <span className="text-white/70 capitalize">{reminder.category}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Created</span>
                              <span className="text-white/70">{format(new Date(), 'MMM d, yyyy')}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Notifications</span>
                              <div className="flex gap-2">
                                {reminder.alarm && <span className="text-indigo-400">Alarm</span>}
                                {reminder.email && <span className="text-indigo-400">Email</span>}
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}