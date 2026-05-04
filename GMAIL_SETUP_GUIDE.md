# Gmail Integration Setup Guide

## 📧 Complete Email Reminder System for Focus Hub

---

## 🔧 Part 1: Gmail API Setup

### Step 1: Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Name it: "Focus Hub Email Reminders"
4. Click "Create"

### Step 2: Enable Gmail API
1. Search for "Gmail API" in the search bar
2. Click "Gmail API"
3. Click "Enable"

### Step 3: Create OAuth 2.0 Credentials
1. Go to "Credentials" in left sidebar
2. Click "Create Credentials" → "OAuth 2.0 Client ID"
3. Select "Web Application"
4. Add authorized redirect URI:
   ```
   http://localhost:3001/api/auth/gmail/callback
   ```
5. Click "Create"
6. Download the JSON file
7. Save as `credentials.json` in your backend root

### Step 4: Get Refresh Token
Create a script to get the refresh token (one-time):

```javascript
// get-refresh-token.js
const { google } = require('googleapis')
const fs = require('fs')

const SCOPES = ['https://www.googleapis.com/auth/gmail.send']

const oauth2Client = new google.auth.OAuth2(
  process.env.GMAIL_CLIENT_ID,
  process.env.GMAIL_CLIENT_SECRET,
  'http://localhost:3001/api/auth/gmail/callback'
)

// Generate auth URL
const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: SCOPES,
  prompt: 'consent'
})

console.log('Visit this URL to authorize:')
console.log(authUrl)
```

Run this, visit the URL, authorize, and save the refresh token from the response.

### Step 5: Environment Variables
Create `.env` file in backend:

```env
# Gmail Configuration
GMAIL_CLIENT_ID=your_client_id_here.apps.googleusercontent.com
GMAIL_CLIENT_SECRET=your_client_secret_here
GMAIL_REFRESH_TOKEN=your_refresh_token_here
GMAIL_USER_EMAIL=your_email@gmail.com
GMAIL_REDIRECT_URL=http://localhost:3001/api/auth/gmail/callback

# App Configuration
APP_URL=http://localhost:3001
APP_ENV=development
DATABASE_URL=your_database_url
```

---

## 🛠️ Part 2: Backend Setup

### Install Dependencies

```bash
npm install express nodemailer googleapis google-auth-library schedule dotenv cors
npm install -D nodemon
```

### Create Backend Server

```javascript
// backend/server.js
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { gmailRouter, gmailService } from './gmail-integration.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())

// Initialize Gmail service on startup
gmailService.initializeGmail().catch(err => {
  console.error('Failed to initialize Gmail:', err)
})

// Routes
app.use(gmailRouter)

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'Focus Hub Backend' })
})

// Start server
app.listen(PORT, () => {
  console.log(`Focus Hub Backend running on port ${PORT}`)
})
```

### Update package.json

```json
{
  "type": "module",
  "scripts": {
    "dev": "nodemon server.js",
    "start": "node server.js"
  }
}
```

---

## 🔌 Part 3: Frontend Integration

### Update Store with Backend API

```javascript
// src/store.js
export const useStore = create(
  persist(
    (set) => ({
      // ... existing code ...

      // New: API configuration
      apiUrl: process.env.VITE_API_URL || 'http://localhost:3001',
      userEmail: null,
      setUserEmail: (email) => set({ userEmail: email }),

      // New: Create reminder with email
      addReminderWithEmail: async (reminder) => {
        set((state) => ({
          reminders: [...state.reminders, {
            ...reminder,
            id: Date.now().toString(),
            completed: false,
            expanded: false,
            createdAt: new Date().toISOString()
          }]
        }))

        // Send to backend if email is enabled
        try {
          const state = get()
          if (reminder.email && state.userEmail) {
            const response = await fetch(`${state.apiUrl}/api/reminders/with-email`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                reminder: { ...reminder, dueAt: reminder.date },
                userEmail: state.userEmail
              })
            })

            if (!response.ok) {
              console.error('Failed to create email reminder')
            }
          }
        } catch (error) {
          console.error('Error creating email reminder:', error)
        }
      }
    }),
    { name: 'focus-hub-storage' }
  )
)
```

---

## 🧪 Part 4: Testing

### Test Email Endpoint

```bash
# Test sending email
curl -X POST http://localhost:3001/api/gmail/test \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your_email@gmail.com",
    "reminderText": "Test reminder from Focus Hub"
  }'
```

### Test Complete Flow

1. **Frontend**: Create reminder with email enabled
2. **Backend**: Receives request at `/api/reminders/with-email`
3. **Scheduler**: Schedules email to send at reminder time
4. **Gmail**: Sends email at scheduled time
5. **Frontend**: Shows "Email scheduled" status

---

## 📊 API Documentation

### POST `/api/reminders/with-email`
Create reminder with email notification

**Request:**
```json
{
  "reminder": {
    "text": "Call mom",
    "date": "2024-05-12T17:00:00.000Z",
    "priority": "high",
    "category": "personal",
    "emailEnabled": true,
    "alarmEnabled": true
  },
  "userEmail": "user@gmail.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Reminder created with notifications",
  "reminder": { ... }
}
```

### PATCH `/api/reminders/:id`
Update reminder and reschedule notifications

**Request:**
```json
{
  "reminder": { ... updated reminder ... },
  "userEmail": "user@gmail.com"
}
```

### DELETE `/api/reminders/:id`
Delete reminder and cancel scheduled emails

**Response:**
```json
{
  "success": true,
  "message": "Reminder deleted"
}
```

### GET `/api/reminders/:id/delivery-status`
Check email delivery status

**Response:**
```json
{
  "reminderId": "123",
  "email": {
    "sent": true,
    "timestamp": "2024-05-12T17:00:05.000Z"
  },
  "alarm": {
    "sent": true,
    "timestamp": "2024-05-12T17:00:06.000Z"
  }
}
```

---

## 🔐 Security Considerations

1. **Refresh Token**: Store in environment variables, never in code
2. **OAuth Flow**: Always use `access_type: 'offline'` to get refresh token
3. **Email Validation**: Validate email before saving
4. **Rate Limiting**: Add rate limits to API endpoints
5. **Authentication**: Add user authentication before sending emails
6. **Database**: Store encrypted refresh tokens, not plain text

---

## 📈 Deployment

### Deploy Backend to Heroku

```bash
# 1. Create Heroku app
heroku create focus-hub-backend

# 2. Set environment variables
heroku config:set GMAIL_CLIENT_ID=xxx
heroku config:set GMAIL_CLIENT_SECRET=xxx
heroku config:set GMAIL_REFRESH_TOKEN=xxx
heroku config:set GMAIL_USER_EMAIL=xxx

# 3. Deploy
git push heroku main
```

### Deploy Frontend to Vercel

```bash
# Update environment variable
VITE_API_URL=https://focus-hub-backend.herokuapp.com

# Deploy
vercel --prod
```

---

## ✅ Verification Checklist

- [ ] Gmail API enabled in Google Cloud
- [ ] OAuth credentials created and downloaded
- [ ] Refresh token obtained
- [ ] Environment variables set
- [ ] Backend server starts without errors
- [ ] Test email sends successfully
- [ ] Email arrives in inbox with correct formatting
- [ ] Scheduled emails trigger at correct time
- [ ] Reminders sync between frontend and backend
- [ ] Edit/delete reminders cancel scheduled emails
- [ ] Delivery status tracked in database

---

## 🐛 Troubleshooting

### Email not sending
- Check refresh token validity
- Verify Gmail account has API access
- Check spam folder
- Review Gmail API quotas

### Scheduled email not triggering
- Verify server is running at reminder time
- Check system timezone
- Review scheduler logs
- Verify reminder time is in future

### CORS errors
- Add frontend URL to backend CORS config
- Check API URL in frontend environment

### Authentication failing
- Refresh token may have expired - regenerate it
- Verify credentials.json path is correct
- Check OAuth redirect URL matches

---

## 🚀 Next Steps

1. Implement user authentication (JWT)
2. Add database to persist reminders
3. Add more email templates
4. Implement web push notifications
5. Add SMS reminders (Twilio)
6. Implement recurring reminders
7. Add calendar sync (Google Calendar API)

---

## 📚 Resources

- [Gmail API Docs](https://developers.google.com/gmail/api)
- [Nodemailer Docs](https://nodemailer.com/)
- [node-schedule Docs](https://github.com/node-schedule/node-schedule)
- [OAuth 2.0 Flow](https://developers.google.com/identity/protocols/oauth2)

