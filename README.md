# Focus Hub - Weekly Productivity Planner

A glassmorphism-designed React + Vite app for quick reminder capture and weekly planning.

## 🚀 Features

- **Smart Reminders**: Create reminders using natural language (e.g., "Call Alex tomorrow at 5pm")
- **Weekly View**: See all reminders organized by day
- **Priority Levels**: High, Medium, Low priority indicators
- **Categories**: Personal, Work, Health, Finance
- **Sticky Notes**: Quick notes with color coding
- **Clock Widget**: Real-time display
- **Stats Widget**: Weekly overview
- **Browser Notifications**: Get alerted when reminders are due
- **Local Storage**: Reminders persist across sessions
- **Glassmorphism UI**: Beautiful modern design with animations
- **Mobile Responsive**: Works great on all devices

## 📦 Stack

- **Frontend**: React 18 + Vite
- **State**: Zustand
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Date Parsing**: chrono-node
- **Icons**: Lucide React

## 🛠 Installation

```bash
npm install
```

## 🏃 Development

```bash
npm run dev
```

App runs at `http://localhost:3000`

## 📦 Build

```bash
npm run build
```

Output in `/dist` folder.

## 🚀 Deploy to Vercel

### Option 1: Via Vercel CLI

```bash
npx vercel
```

### Option 2: Via GitHub Integration

1. Push repo to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import project
4. Select `main` branch
5. Framework: Vite
6. Build Command: `npm run build`
7. Deploy!

### Environment Variables

No special env vars needed for MVP. Add to `.env` if needed later.

## 📝 Critical Fixes Applied

✅ Removed sensitive sample data (password from sticky notes)
✅ Fixed sidebar responsive logic (uses React state instead of window.innerWidth)
✅ Added createdAt field to reminders
✅ Added edit reminder functionality
✅ Made search functionality work with filters

## 📋 Next Phase Tasks

From the brief, next improvements:

- [ ] Add backend (Node.js/Express or Next.js)
- [ ] Add authentication (Supabase/Clerk)
- [ ] Move data to database (PostgreSQL/Supabase)
- [ ] Implement real web push notifications
- [ ] Add edit modal UI
- [ ] Add drag-and-drop between days
- [ ] Add recurring reminders
- [ ] Add email reminders

## 🔧 Project Structure

```
src/
├── components/
│   ├── QuickAdd.jsx          # Quick add modal
│   ├── WeeklyView.jsx        # Weekly reminders view
│   ├── StickyNotes.jsx       # Sticky notes board
│   ├── ClockWidget.jsx       # Clock display
│   └── StatsWidget.jsx       # Weekly stats
├── App.jsx                   # Main app
├── store.js                  # Zustand state management
├── main.jsx                  # React entry
└── index.css                 # Tailwind styles
```

## 📄 License

MIT
