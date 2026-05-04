// Gmail Integration Backend - Implementation Guide
// This is a complete backend service for Gmail email reminders

import nodemailer from 'nodemailer'
import { google } from 'googleapis'
import schedule from 'node-schedule'

/**
 * SETUP REQUIRED:
 *
 * 1. Install packages:
 *    npm install nodemailer googleapis google-auth-library schedule
 *
 * 2. Get Gmail API credentials:
 *    - Go to Google Cloud Console
 *    - Create OAuth 2.0 credentials (Desktop app)
 *    - Download credentials.json
 *    - Store client ID and secret in .env
 *
 * 3. Environment variables needed:
 *    GMAIL_CLIENT_ID=your_client_id
 *    GMAIL_CLIENT_SECRET=your_client_secret
 *    GMAIL_REFRESH_TOKEN=user_refresh_token
 *    GMAIL_USER_EMAIL=user@gmail.com
 */

// ============================================
// GMAIL SERVICE CLASS
// ============================================

class GmailReminderService {
  constructor() {
    this.oauth2Client = null
    this.transporter = null
    this.scheduledJobs = new Map() // Track scheduled reminder jobs
  }

  /**
   * Initialize Gmail OAuth2 client
   */
  async initializeGmail() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GMAIL_CLIENT_ID,
      process.env.GMAIL_CLIENT_SECRET,
      process.env.GMAIL_REDIRECT_URL || 'http://localhost:3001/api/auth/gmail/callback'
    )

    // Set stored refresh token
    this.oauth2Client.setCredentials({
      refresh_token: process.env.GMAIL_REFRESH_TOKEN
    })

    // Create nodemailer transport
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        type: 'OAuth2',
        user: process.env.GMAIL_USER_EMAIL,
        clientId: process.env.GMAIL_CLIENT_ID,
        clientSecret: process.env.GMAIL_CLIENT_SECRET,
        refreshToken: process.env.GMAIL_REFRESH_TOKEN,
        accessToken: await this.getAccessToken()
      }
    })
  }

  /**
   * Get fresh access token
   */
  async getAccessToken() {
    const { credentials } = await this.oauth2Client.refreshAccessToken()
    return credentials.access_token
  }

  /**
   * Send email reminder to user
   */
  async sendEmailReminder(reminder, userEmail) {
    if (!this.transporter) {
      await this.initializeGmail()
    }

    const emailTemplate = this.generateEmailTemplate(reminder)

    try {
      const info = await this.transporter.sendMail({
        from: process.env.GMAIL_USER_EMAIL,
        to: userEmail,
        subject: `📌 Reminder: ${reminder.text}`,
        html: emailTemplate.html,
        text: emailTemplate.text
      })

      console.log('Email sent:', info.messageId)
      return {
        success: true,
        messageId: info.messageId,
        timestamp: new Date()
      }
    } catch (error) {
      console.error('Email send failed:', error)
      return {
        success: false,
        error: error.message,
        timestamp: new Date()
      }
    }
  }

  /**
   * Generate HTML email template
   */
  generateEmailTemplate(reminder) {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
            .container { max-width: 500px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                     color: white; padding: 20px; border-radius: 8px 8px 0 0; }
            .content { background: #f5f5f5; padding: 20px; border-radius: 0 0 8px 8px; }
            .task { font-size: 18px; font-weight: bold; color: #333; margin: 10px 0; }
            .priority { display: inline-block; padding: 4px 8px; border-radius: 4px;
                       font-size: 12px; font-weight: bold; }
            .priority-high { background: #ff4757; color: white; }
            .priority-medium { background: #ffa502; color: white; }
            .priority-low { background: #2ed573; color: white; }
            .details { margin: 15px 0; }
            .detail-item { margin: 8px 0; }
            .label { color: #666; font-size: 12px; text-transform: uppercase; }
            .button { display: inline-block; padding: 10px 20px; background: #667eea;
                     color: white; text-decoration: none; border-radius: 4px; margin-top: 10px; }
            .footer { color: #999; font-size: 12px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>📌 Focus Hub Reminder</h2>
            </div>
            <div class="content">
              <div class="task">${reminder.text}</div>

              <div class="priority">
                <span class="priority ${`priority-${reminder.priority}`}">
                  ${reminder.priority.toUpperCase()}
                </span>
              </div>

              <div class="details">
                <div class="detail-item">
                  <span class="label">📅 Date & Time</span>
                  <div>${new Date(reminder.dueAt).toLocaleString()}</div>
                </div>

                <div class="detail-item">
                  <span class="label">📂 Category</span>
                  <div>${reminder.category || 'Personal'}</div>
                </div>

                ${reminder.description ? `
                <div class="detail-item">
                  <span class="label">📝 Description</span>
                  <div>${reminder.description}</div>
                </div>
                ` : ''}
              </div>

              <a href="${process.env.APP_URL}/reminders/${reminder.id}" class="button">
                View in Focus Hub
              </a>

              <div class="footer">
                <p>Don't forget to mark this reminder as complete once you've finished!</p>
                <p>&copy; 2024 Focus Hub - Your Weekly Productivity Planner</p>
              </div>
            </div>
          </div>
        </body>
      </html>
    `

    const text = `
      Focus Hub Reminder
      ==================

      Task: ${reminder.text}
      Priority: ${reminder.priority}
      Date & Time: ${new Date(reminder.dueAt).toLocaleString()}
      Category: ${reminder.category || 'Personal'}

      View in Focus Hub: ${process.env.APP_URL}/reminders/${reminder.id}

      © 2024 Focus Hub
    `

    return { html, text }
  }

  /**
   * Schedule a reminder email to be sent at specific time
   */
  scheduleReminderEmail(reminder, userEmail) {
    const jobKey = `${reminder.id}-email`
    const scheduledTime = new Date(reminder.dueAt)

    // Remove existing job if any
    if (this.scheduledJobs.has(jobKey)) {
      this.scheduledJobs.get(jobKey).cancel()
    }

    // Schedule new job
    const job = schedule.scheduleJob(scheduledTime, async () => {
      console.log(`Sending email reminder for: ${reminder.text}`)
      const result = await this.sendEmailReminder(reminder, userEmail)

      // Store delivery status
      await this.saveDeliveryStatus(reminder.id, result)

      // Remove from scheduled jobs
      this.scheduledJobs.delete(jobKey)
    })

    // Store scheduled job reference
    this.scheduledJobs.set(jobKey, job)

    console.log(`Email reminder scheduled for: ${reminder.text} at ${scheduledTime}`)
  }

  /**
   * Cancel scheduled reminder email
   */
  cancelScheduledEmail(reminderId) {
    const jobKey = `${reminderId}-email`

    if (this.scheduledJobs.has(jobKey)) {
      this.scheduledJobs.get(jobKey).cancel()
      this.scheduledJobs.delete(jobKey)
      console.log(`Cancelled scheduled email for reminder: ${reminderId}`)
    }
  }

  /**
   * Save delivery status to database
   */
  async saveDeliveryStatus(reminderId, status) {
    // TODO: Implement database save
    console.log(`Delivery status for ${reminderId}:`, status)
  }
}

// ============================================
// EXPRESS API ROUTES
// ============================================

import express from 'express'
import { createClient } from '@supabase/supabase-js'

const router = express.Router()
const gmailService = new GmailReminderService()

/**
 * Initialize Gmail (call once on server startup)
 */
router.post('/api/gmail/init', async (req, res) => {
  try {
    await gmailService.initializeGmail()
    res.json({ success: true, message: 'Gmail service initialized' })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

/**
 * Send test email
 */
router.post('/api/gmail/test', async (req, res) => {
  const { email, reminderText } = req.body

  const testReminder = {
    id: 'test-' + Date.now(),
    text: reminderText || 'Test reminder',
    category: 'work',
    priority: 'high',
    dueAt: new Date(),
    description: 'This is a test email from Focus Hub'
  }

  try {
    const result = await gmailService.sendEmailReminder(testReminder, email)
    res.json(result)
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

/**
 * Create reminder with email notification
 */
router.post('/api/reminders/with-email', async (req, res) => {
  const { reminder, userEmail } = req.body

  try {
    // 1. Save to database
    // const savedReminder = await saveReminderToDatabase(reminder)

    // 2. Schedule email if enabled
    if (reminder.emailEnabled) {
      gmailService.scheduleReminderEmail(reminder, userEmail)
    }

    // 3. Schedule alarm if enabled
    if (reminder.alarmEnabled) {
      // TODO: Implement web push notification
    }

    res.json({
      success: true,
      message: 'Reminder created with notifications',
      reminder: reminder
    })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

/**
 * Update reminder and reschedule notifications
 */
router.patch('/api/reminders/:id', async (req, res) => {
  const { id } = req.params
  const { reminder, userEmail } = req.body

  try {
    // Cancel existing scheduled emails
    gmailService.cancelScheduledEmail(id)

    // Reschedule if email still enabled
    if (reminder.emailEnabled) {
      gmailService.scheduleReminderEmail(reminder, userEmail)
    }

    res.json({ success: true, message: 'Reminder updated' })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

/**
 * Delete reminder and cancel notifications
 */
router.delete('/api/reminders/:id', async (req, res) => {
  const { id } = req.params

  try {
    // Cancel scheduled email
    gmailService.cancelScheduledEmail(id)

    // Delete from database
    // await deleteReminderFromDatabase(id)

    res.json({ success: true, message: 'Reminder deleted' })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

/**
 * Get delivery status for a reminder
 */
router.get('/api/reminders/:id/delivery-status', async (req, res) => {
  const { id } = req.params

  try {
    // TODO: Fetch from database
    const status = {
      reminderId: id,
      email: { sent: true, timestamp: new Date() },
      alarm: { sent: false }
    }

    res.json(status)
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export { router as gmailRouter, GmailReminderService, gmailService }
