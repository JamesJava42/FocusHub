import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useStore = create(
  persist(
    (set, get) => ({
      // Reminders
      reminders: [
        {
          id: '1',
          text: 'Team standup meeting',
          date: new Date(Date.now() + 86400000).toISOString(),
          priority: 'high',
          alarm: true,
          email: false,
          completed: false,
          category: 'work',
          expanded: false,
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          text: 'Review project proposal',
          date: new Date(Date.now() + 172800000).toISOString(),
          priority: 'medium',
          alarm: false,
          email: true,
          completed: false,
          category: 'work',
          expanded: false,
          createdAt: new Date().toISOString()
        },
        {
          id: '3',
          text: 'Buy groceries',
          date: new Date(Date.now() + 259200000).toISOString(),
          priority: 'low',
          alarm: true,
          email: false,
          completed: false,
          category: 'personal',
          expanded: false,
          createdAt: new Date().toISOString()
        }
      ],

      // Sticky notes
      stickyNotes: [
        {
          id: 's1',
          text: 'Call dentist @ 3pm',
          color: 'yellow',
          position: { x: 20, y: 20 }
        },
        {
          id: 's2',
          text: 'Prepare weekly plan',
          color: 'pink',
          position: { x: 200, y: 50 }
        }
      ],

      // Quick add modal
      isQuickAddOpen: false,
      searchQuery: '',

      // Actions
      addReminder: (reminder) => set((state) => ({
        reminders: [...state.reminders, { ...reminder, id: Date.now().toString(), completed: false, expanded: false, createdAt: new Date().toISOString() }]
      })),

      editReminder: (id, updates) => set((state) => ({
        reminders: state.reminders.map(r =>
          r.id === id ? { ...r, ...updates } : r
        )
      })),

      toggleComplete: (id) => set((state) => ({
        reminders: state.reminders.map(r => 
          r.id === id ? { ...r, completed: !r.completed } : r
        )
      })),

      deleteReminder: (id) => set((state) => ({
        reminders: state.reminders.filter(r => r.id !== id)
      })),

      toggleExpand: (id) => set((state) => ({
        reminders: state.reminders.map(r =>
          r.id === id ? { ...r, expanded: !r.expanded } : r
        )
      })),

      addStickyNote: (note) => set((state) => ({
        stickyNotes: [...state.stickyNotes, { ...note, id: 's' + Date.now() }]
      })),

      deleteStickyNote: (id) => set((state) => ({
        stickyNotes: state.stickyNotes.filter(n => n.id !== id)
      })),

      setQuickAddOpen: (open) => set({ isQuickAddOpen: open }),

      setSearchQuery: (query) => set({ searchQuery: query }),

      // Get reminders for specific day
      getRemindersForDay: (date) => {
        const state = get()
        const targetDate = new Date(date)
        return state.reminders.filter(r => {
          const rDate = new Date(r.date)
          return rDate.toDateString() === targetDate.toDateString()
        }).sort((a, b) => new Date(a.date) - new Date(b.date))
      },

      // Search reminders
      searchReminders: () => {
        const state = get()
        const query = state.searchQuery.toLowerCase()
        if (!query) return state.reminders

        return state.reminders.filter(r =>
          r.text.toLowerCase().includes(query) ||
          r.category.toLowerCase().includes(query) ||
          r.priority.toLowerCase().includes(query)
        )
      }
    }),
    {
      name: 'focus-hub-storage',
      partialize: (state) => ({ reminders: state.reminders, stickyNotes: state.stickyNotes })
    }
  )
)