# Email & Gmail Integration - Current State Assessment

## 📋 Current Status

### ✅ What Exists
- Email toggle UI in Quick Add
- Email flag stored in reminder objects
- Email icon display in Weekly View
- "Coming Soon" label on email feature

### ❌ What's Missing
- No Gmail API integration
- No backend to process reminders
- No email sending capability
- No NLP suggestion training
- No AI suggestion system
- No corner case handling for NLP

---

## 🧪 NLP Corner Cases - Current Testing

### Test 1: Time Variations
```
Input: "meet tom 10am"
Expected: Today/Tomorrow at 10 AM
Current: chrono-node handles it ✅

Input: "10am meet tom"  
Expected: Same time detection
Current: Works - chrono finds "10am" ✅

Input: "meet tom 10"
Expected: Today at 10 AM
Current: Ambiguous - parsed as midnight by default ⚠️
Fix needed: Better time-only parsing

Input: "meet tom at ten pm"
Expected: Today at 10 PM
Current: Text numbers like "ten" - chrono doesn't handle well ❌
Need: Number word conversion
```

### Test 2: Relative Dates
```
Input: "next week monday"
Expected: Monday of next week
Current: Works ✅

Input: "last friday"
Expected: Previous Friday
Current: Works ✅

Input: "in 3 days"
Expected: 3 days from today
Current: Works ✅

Input: "2 weeks from now"
Expected: +14 days
Current: Works ✅

Input: "fortnight"
Expected: +14 days
Current: chrono may not recognize ⚠️
Need: Common time expression support
```

### Test 3: Priority Keywords
```
Input: "urgent call mom"
Expected: Priority=high, Text="call mom"
Current: Parsed as text only ❌
Need: Priority extraction from keywords

Keywords to support:
- urgent, important, asap, critical → HIGH
- moderate, normal → MEDIUM  
- low, whenever, eventually → LOW
```

### Test 4: Category Keywords
```
Input: "buy groceries work task"
Expected: Category=work, Text="buy groceries"
Current: No extraction ❌
Need: Category detection from text

Keywords:
- "work", "project", "meeting", "call" → WORK
- "buy", "get", "purchase" → PERSONAL
- "doctor", "gym", "health" → HEALTH
- "pay", "bill", "invoice" → FINANCE
```

### Test 5: Recurring Keywords
```
Input: "call mom every monday at 5pm"
Expected: Recurring=weekly, Text="call mom"
Current: No recurring support ❌
Need: Recurring pattern detection

Patterns:
- "every", "daily", "weekly", "monthly"
- "each", "repeat"
- "regularly", "always"
```

### Test 6: Duration/Length
```
Input: "meeting 2 hours starting friday at 3pm"
Expected: Start=Fri 3pm, End=Fri 5pm
Current: Only gets start time ⚠️
Need: End time calculation

Input: "30 minute call with john thursday"
Expected: 30min duration, Thursday
Current: Ignores duration ❌
```

### Test 7: Edge Cases
```
Input: "" (empty)
Expected: No parse, button disabled
Current: Works ✅

Input: "   " (spaces only)
Expected: No parse
Current: Works ✅

Input: "🎉🎊📅" (emoji only)
Expected: No parse
Current: May fail ⚠️
Need: Emoji handling

Input: "CALL MOM TOMORROW 5PM" (all caps)
Expected: Works same as lowercase
Current: Works ✅

Input: "Call mom tomorrow 5pm" * 1000 characters
Expected: Handle gracefully
Current: May be slow ⚠️
Need: Input length limit
```

### Test 8: Ambiguous Inputs
```
Input: "5"
Expected: Unclear - 5am? 5pm? 5 hours? 5 days?
Current: Parsed as time 5:00 AM
Improvement: Ask user for clarification

Input: "next month"
Expected: First day of next month? Middle? Unclear
Current: May default to 1st
Improvement: Better default handling

Input: "Spring break"
Expected: Needs calendar data
Current: No parsing ❌
Need: Holiday/event support (future)
```

### Test 9: Multi-Event Inputs
```
Input: "meeting 2pm and dinner 7pm"
Expected: Parse both events
Current: May only parse first ⚠️
Need: Multiple event extraction

Input: "call john then email Sarah"
Expected: Two reminders?
Current: Single reminder ❌
Need: Multi-action support (future)
```

### Test 10: Natural Language Cleanup
```
Input: "REMIND ME to call mom tomorrow at 5pm"
Expected: Text="call mom", Date=tomorrow 5pm
Current: Text includes "REMIND ME" ⚠️
Need: Command word removal

Input: "I should call mom tomorrow"
Expected: Text="call mom", No time
Current: Entire string becomes text ⚠️
Need: Action word extraction
```

---

## 🔴 Identified NLP Gaps

| Issue | Current | Needed |
|-------|---------|--------|
| Text numbers ("ten pm") | ❌ Not supported | ✅ Convert to digits |
| Priority extraction | ❌ Not supported | ✅ urgent, important, critical |
| Category extraction | ❌ Not supported | ✅ work, personal, health |
| Recurring detection | ❌ Not supported | ✅ daily, weekly, monthly |
| Duration parsing | ❌ Not supported | ✅ "2 hours", "30 mins" |
| Command removal | ❌ Not supported | ✅ "remind me", "tell me" |
| Multiple events | ❌ Not supported | ✅ Parse multiple reminders |
| Emoji handling | ⚠️ May fail | ✅ Filter/support |
| Input validation | ⚠️ Partial | ✅ Max length, safe input |
| Ambiguity detection | ❌ Not supported | ✅ Ask user for clarification |

---

## 📧 Gmail Integration - Missing

### Current Architecture
```
Focus Hub App (Frontend Only)
    ↓
Zustand Store + LocalStorage
    ↓
No Backend Connection ❌
    ↓
No Gmail API ❌
    ↓
No Email Sending ❌
```

### Needed Architecture
```
Focus Hub App (Frontend)
    ↓
API Layer (Backend)
    ↓
Gmail API Integration
    ↓
Email Reminders to User
    ↓
Cloud Sync & Notifications
```

### Gmail Integration Requirements
1. OAuth 2.0 authentication
2. Gmail API client setup
3. Email sending functionality
4. Scheduled email delivery
5. Email template management
6. Delivery status tracking

---

## 🚀 Recommended Implementation Plan

### Phase 1: Improve NLP (Today)
- [ ] Add text-to-number conversion
- [ ] Extract priority keywords
- [ ] Extract category keywords
- [ ] Input validation & sanitization
- [ ] Better error handling

### Phase 2: Add Gmail Integration (This Week)
- [ ] Set up backend (Node.js + Express or Next.js)
- [ ] Implement OAuth 2.0 flow
- [ ] Create Gmail API client
- [ ] Add email reminder functionality
- [ ] Add delivery status tracking

### Phase 3: Advanced Features (Next Week)
- [ ] Recurring reminder support
- [ ] Notification scheduling
- [ ] Suggestion system
- [ ] ML-based priority prediction
- [ ] Calendar sync (Google Calendar)

---

## Current Test Results Summary

✅ **Working Well:**
- Basic date/time parsing
- Relative dates (next week, tomorrow)
- Multiple time formats
- Week day parsing
- Timezone handling (local)

⚠️ **Needs Improvement:**
- Duration parsing
- Emoji handling
- Input sanitization
- Ambiguity detection

❌ **Not Implemented:**
- Text number conversion (ten → 10)
- Priority/category extraction
- Recurring detection
- Multi-event parsing
- Gmail integration
- Suggestion system

