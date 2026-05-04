import React from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, AlertCircle, Clock, TrendingUp } from 'lucide-react'
import { useStore } from '../store'
import { isThisWeek, isToday, parseISO } from 'date-fns'

export default function StatsWidget() {
  const { reminders } = useStore()

  const stats = {
    total: reminders.length,
    completed: reminders.filter(r => r.completed).length,
    highPriority: reminders.filter(r => r.priority === 'high' && !r.completed).length,
    today: reminders.filter(r => isToday(parseISO(r.date)) && !r.completed).length
  }

  const statItems = [
    { 
      label: 'Done', 
      value: stats.completed, 
      total: stats.total,
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
      color: 'text-emerald-400'
    },
    { 
      label: 'Urgent', 
      value: stats.highPriority, 
      icon: <AlertCircle className="w-4 h-4 text-red-400" />,
      color: 'text-red-400'
    },
    { 
      label: 'Today', 
      value: stats.today, 
      icon: <Clock className="w-4 h-4 text-indigo-400" />,
      color: 'text-indigo-400'
    }
  ]

  return (
    <div className="glass-card rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-white/60">This Week</h3>
        <TrendingUp className="w-4 h-4 text-white/30" />
      </div>

      <div className="grid grid-cols-3 gap-3">
        {statItems.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="text-center"
          >
            <div className="flex justify-center mb-1">
              {stat.icon}
            </div>
            <p className={`text-xl font-bold ${stat.color}`}>
              {stat.value}
            </p>
            <p className="text-xs text-white/30">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="mt-3">
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stats.total > 0 ? (stats.completed / stats.total) * 100 : 0}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
          />
        </div>
        <p className="text-xs text-white/30 mt-1.5 text-center">
          {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}% complete
        </p>
      </div>
    </div>
  )
}