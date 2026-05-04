import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, StickyNote, Bell, Settings,
  Plus, Menu, X, Search, Sparkles
} from 'lucide-react'
import { useStore } from './store'
import WeeklyView from './components/WeeklyView'
import StickyNotes from './components/StickyNotes'
import ClockWidget from './components/ClockWidget'
import StatsWidget from './components/StatsWidget'
import QuickAdd from './components/QuickAdd'

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'notes', label: 'Notes', icon: StickyNote },
  { id: 'reminders', label: 'Reminders', icon: Bell }
]

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isLargeScreen, setIsLargeScreen] = useState(typeof window !== 'undefined' && window.innerWidth >= 1024)
  const { setQuickAddOpen, reminders, setSearchQuery, searchQuery } = useStore()

  const upcomingCount = reminders.filter(r => !r.completed).length

  // Handle screen resize
  useEffect(() => {
    const handleResize = () => {
      setIsLargeScreen(window.innerWidth >= 1024)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div className="min-h-screen gradient-bg mesh-gradient relative">
      {/* Floating Orbs Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="floating-orb w-96 h-96 bg-indigo-600/20 -top-20 -left-20 animate-float" />
        <div className="floating-orb w-80 h-80 bg-purple-600/15 top-1/3 right-0 animate-float" style={{ animationDelay: '2s' }} />
        <div className="floating-orb w-72 h-72 bg-pink-600/10 bottom-0 left-1/3 animate-float" style={{ animationDelay: '4s' }} />
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 glass-card-strong px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-8 h-8 rounded-xl glass-card flex items-center justify-center"
          >
            {sidebarOpen ? <X className="w-4 h-4 text-white" /> : <Menu className="w-4 h-4 text-white" />}
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-white">Focus Hub</span>
          </div>
        </div>
        <button 
          onClick={() => setQuickAddOpen(true)}
          className="w-8 h-8 rounded-xl btn-primary flex items-center justify-center"
        >
          <Plus className="w-4 h-4 text-white" />
        </button>
      </div>

      <div className="flex pt-14 lg:pt-0">
        {/* Sidebar */}
        <AnimatePresence>
          {(sidebarOpen || isLargeScreen) && (
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className={`fixed lg:sticky top-0 lg:top-0 left-0 z-30 w-72 h-screen glass-card-strong border-r border-white/10 flex flex-col ${
                !sidebarOpen && 'hidden lg:flex'
              }`}
            >
              {/* Logo */}
              <div className="p-6 flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="font-bold text-white text-lg">Focus Hub</h1>
                  <p className="text-xs text-white/40">Weekly Productivity</p>
                </div>
              </div>

              {/* Search */}
              <div className="px-4 mb-4">
                <div className="glass-input rounded-xl px-3 py-2.5 flex items-center gap-2">
                  <Search className="w-4 h-4 text-white/30" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search reminders..."
                    className="bg-transparent text-sm text-white placeholder-white/30 outline-none flex-1"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="text-white/30 hover:text-white/60 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Navigation */}
              <nav className="flex-1 px-3 space-y-1">
                {tabs.map(tab => {
                  const Icon = tab.icon
                  const isActive = activeTab === tab.id

                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id)
                        setSidebarOpen(false)
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                        isActive 
                          ? 'bg-indigo-500/20 text-indigo-300' 
                          : 'text-white/50 hover:text-white/70 hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-sm font-medium">{tab.label}</span>
                      {tab.id === 'reminders' && upcomingCount > 0 && (
                        <span className="ml-auto w-5 h-5 rounded-full bg-red-500/20 text-red-400 text-xs flex items-center justify-center">
                          {upcomingCount}
                        </span>
                      )}
                    </button>
                  )
                })}
              </nav>

              {/* Quick Add Button */}
              <div className="p-4">
                <button
                  onClick={() => {
                    setQuickAddOpen(true)
                    setSidebarOpen(false)
                  }}
                  className="w-full btn-primary rounded-xl py-3 flex items-center justify-center gap-2 text-white font-medium"
                >
                  <Plus className="w-5 h-5" />
                  Quick Add
                </button>
              </div>

              {/* User Profile */}
              <div className="p-4 border-t border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-sm font-semibold">
                    JD
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white font-medium truncate">John Doe</p>
                    <p className="text-xs text-white/40">Pro Plan</p>
                  </div>
                  <button className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors">
                    <Settings className="w-4 h-4 text-white/40" />
                  </button>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Overlay for mobile sidebar */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8 max-w-5xl mx-auto w-full">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <ClockWidget />
                <StatsWidget />
                <WeeklyView />
              </motion.div>
            )}

            {activeTab === 'notes' && (
              <motion.div
                key="notes"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <StickyNotes />
              </motion.div>
            )}

            {activeTab === 'reminders' && (
              <motion.div
                key="reminders"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <WeeklyView />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Floating Action Button (Mobile) */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setQuickAddOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full btn-primary flex items-center justify-center shadow-lg shadow-indigo-500/40 z-40 lg:hidden"
      >
        <Plus className="w-6 h-6 text-white" />
      </motion.button>

      {/* Quick Add Modal */}
      <QuickAdd />
    </div>
  )
}