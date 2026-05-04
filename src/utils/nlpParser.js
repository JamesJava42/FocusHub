import * as chrono from 'chrono-node'

// Priority keywords mapping
const priorityKeywords = {
  high: ['urgent', 'important', 'asap', 'critical', 'emergency', 'immediate', 'priority', 'urgent!'],
  medium: ['moderate', 'normal', 'regular', 'standard'],
  low: ['low', 'whenever', 'eventually', 'sometime', 'flexible']
}

// Category keywords mapping
const categoryKeywords = {
  work: ['work', 'project', 'meeting', 'call', 'email', 'client', 'team', 'deadline', 'presentation'],
  health: ['doctor', 'gym', 'exercise', 'medication', 'health', 'appointment', 'dentist', 'checkup'],
  finance: ['pay', 'bill', 'invoice', 'transfer', 'budget', 'expense', 'purchase', 'buy'],
  personal: ['buy', 'get', 'groceries', 'shopping', 'laundry', 'clean', 'personal', 'hobby']
}

// Common command words to remove
const commandWords = [
  'remind', 'remind me', 'tell me', 'alert me', 'notify me',
  'create', 'add', 'set', 'schedule', 'please'
]

// Text number conversion
const textNumbers = {
  'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
  'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
  'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
  'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20
}

// Recurring keywords
const recurringKeywords = {
  daily: ['daily', 'every day', 'each day'],
  weekly: ['weekly', 'every week', 'each week', 'every monday', 'every tuesday'],
  monthly: ['monthly', 'every month', 'each month'],
  yearly: ['yearly', 'annually', 'every year']
}

/**
 * Enhanced NLP Parser for reminders
 * Extracts: date, time, priority, category, recurring, and clean text
 */
export const enhancedNLPParser = (text) => {
  if (!text || text.trim().length === 0) {
    return {
      text: '',
      date: null,
      priority: 'medium',
      category: 'personal',
      recurring: null,
      confidence: 0
    }
  }

  const originalText = text.trim()
  let cleanText = originalText

  // Step 1: Remove command words
  commandWords.forEach(cmd => {
    const regex = new RegExp(`^${cmd}\\s+`, 'i')
    cleanText = cleanText.replace(regex, '')
  })

  // Step 2: Extract priority
  let priority = 'medium'
  let foundPriority = false

  for (const [level, keywords] of Object.entries(priorityKeywords)) {
    for (const keyword of keywords) {
      if (new RegExp(`\\b${keyword}\\b`, 'i').test(cleanText)) {
        priority = level
        foundPriority = true
        // Remove priority keyword from text
        cleanText = cleanText.replace(new RegExp(`\\b${keyword}\\b`, 'i'), '').trim()
        break
      }
    }
    if (foundPriority) break
  }

  // Step 3: Extract category
  let category = 'personal'
  for (const [cat, keywords] of Object.entries(categoryKeywords)) {
    for (const keyword of keywords) {
      if (new RegExp(`\\b${keyword}\\b`, 'i').test(cleanText)) {
        category = cat
        // Don't remove category keywords - they're part of the task
        break
      }
    }
  }

  // Step 4: Extract recurring pattern
  let recurring = null
  for (const [pattern, keywords] of Object.entries(recurringKeywords)) {
    for (const keyword of keywords) {
      if (new RegExp(`\\b${keyword}\\b`, 'i').test(cleanText)) {
        recurring = pattern
        break
      }
    }
  }

  // Step 5: Convert text numbers to digits (e.g., "ten pm" → "10 pm")
  let processedText = cleanText
  for (const [textNum, digit] of Object.entries(textNumbers)) {
    const regex = new RegExp(`\\b${textNum}\\b`, 'i')
    processedText = processedText.replace(regex, digit.toString())
  }

  // Step 6: Parse date and time using chrono
  let date = null
  let confidence = 0
  let dateText = ''

  try {
    const results = chrono.parse(processedText, new Date(), {
      forwardDate: true
    })

    if (results && results.length > 0) {
      const firstResult = results[0]
      date = firstResult.start.date()
      dateText = firstResult.text
      confidence = 0.9 // High confidence when chrono succeeds

      // Remove date text from task description
      cleanText = cleanText.replace(new RegExp(`\\b${firstResult.text}\\b`, 'i'), '').trim()
    } else {
      confidence = 0.3 // Low confidence if no date found
    }
  } catch (error) {
    console.log('Parsing error:', error)
    confidence = 0.2
  }

  // Step 7: Final cleanup - remove extra spaces
  cleanText = cleanText.replace(/\s+/g, ' ').trim()

  // If no text remains after removing date, use original
  if (!cleanText || cleanText.length < 3) {
    cleanText = originalText.replace(dateText, '').trim()
  }

  return {
    text: cleanText,
    date: date,
    priority: priority,
    category: category,
    recurring: recurring,
    confidence: confidence,
    dateText: dateText
  }
}

/**
 * Validate and sanitize user input
 */
export const sanitizeInput = (text) => {
  if (typeof text !== 'string') return ''

  // Max 500 characters
  text = text.substring(0, 500)

  // Remove dangerous characters but keep emojis
  text = text.replace(/[<>\"']/g, '')

  // Trim whitespace
  return text.trim()
}

/**
 * Get suggestion for ambiguous input
 */
export const getAmbiguitySuggestions = (text) => {
  const suggestions = []

  // Check for ambiguous times
  if (/\b\d{1,2}\b(?!:\d)/.test(text) && !/am|pm/i.test(text)) {
    suggestions.push({
      type: 'time_ambiguity',
      message: 'Time ambiguous - did you mean AM or PM?',
      options: [
        { label: 'AM', value: 'am' },
        { label: 'PM', value: 'pm' }
      ]
    })
  }

  // Check for no date specified
  if (!/tomorrow|today|monday|tuesday|wednesday|thursday|friday|saturday|sunday|next|last|week|month|day|hour|minute/i.test(text)) {
    suggestions.push({
      type: 'date_missing',
      message: 'No specific date/time found. Default to today?',
      options: [
        { label: 'Today', value: 'today' },
        { label: 'Tomorrow', value: 'tomorrow' },
        { label: 'Next Week', value: 'next_week' }
      ]
    })
  }

  return suggestions
}

/**
 * Generate human-readable description of parsed reminder
 */
export const generateReminderDescription = (parsed) => {
  let description = ''

  if (parsed.text) {
    description += `📝 Task: ${parsed.text}`
  }

  if (parsed.date) {
    description += `\n🕐 When: ${parsed.date.toLocaleDateString()} at ${parsed.date.toLocaleTimeString()}`
  } else {
    description += `\n🕐 When: Not specified (will default to today)`
  }

  if (parsed.priority !== 'medium') {
    const emoji = parsed.priority === 'high' ? '🔴' : '🟡'
    description += `\n${emoji} Priority: ${parsed.priority.toUpperCase()}`
  }

  if (parsed.category !== 'personal') {
    description += `\n📂 Category: ${parsed.category}`
  }

  if (parsed.recurring) {
    description += `\n🔄 Recurring: ${parsed.recurring}`
  }

  description += `\n✨ Confidence: ${Math.round(parsed.confidence * 100)}%`

  return description
}

export default {
  enhancedNLPParser,
  sanitizeInput,
  getAmbiguitySuggestions,
  generateReminderDescription
}
