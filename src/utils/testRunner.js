// Test Suite for NLP and Gmail Integration
// Focus Hub Complete Testing Framework

import { enhancedNLPParser, sanitizeInput, getAmbiguitySuggestions } from '../utils/nlpParser.js'

// ============================================
// NLP PARSER TEST CASES
// ============================================

const nlpTestCases = [
  {
    name: 'Basic time with task',
    input: 'Call mom tomorrow at 5pm',
    expected: {
      text: 'Call mom',
      priority: 'medium',
      category: 'personal',
      dateDetected: true
    }
  },
  {
    name: 'Text numbers conversion',
    input: 'Meet John at ten pm tomorrow',
    expected: {
      text: 'Meet John',
      dateDetected: true,
      priority: 'medium'
    }
  },
  {
    name: 'Priority keyword extraction',
    input: 'Urgent meeting with client tomorrow at 3pm',
    expected: {
      text: 'meeting with client',
      priority: 'high',
      dateDetected: true
    }
  },
  {
    name: 'Low priority task',
    input: 'Eventually call John whenever you have time',
    expected: {
      text: 'call John whenever you have time',
      priority: 'low'
    }
  },
  {
    name: 'Category extraction - work',
    input: 'Work meeting next monday at 2pm',
    expected: {
      text: 'meeting',
      category: 'work',
      dateDetected: true
    }
  },
  {
    name: 'Category extraction - health',
    input: 'Doctor appointment friday morning',
    expected: {
      text: 'appointment',
      category: 'health',
      dateDetected: true
    }
  },
  {
    name: 'Category extraction - finance',
    input: 'Pay electric bill by end of month',
    expected: {
      text: 'electric bill by end of month',
      category: 'finance'
    }
  },
  {
    name: 'Command word removal',
    input: 'Remind me to call mom tomorrow',
    expected: {
      text: 'call mom',
      dateDetected: true
    }
  },
  {
    name: 'Recurring detection',
    input: 'Call dentist every month for checkup',
    expected: {
      recurring: 'monthly',
      text: 'call dentist for checkup'
    }
  },
  {
    name: 'Multiple word numbers',
    input: 'Twenty people meeting at three thirty pm',
    expected: {
      text: 'people meeting',
      dateDetected: true
    }
  },
  {
    name: 'Complex date relative',
    input: 'Next week monday at 10 pm',
    expected: {
      text: 'Next week monday at 10 pm',
      dateDetected: true
    }
  },
  {
    name: 'No date specified',
    input: 'Buy groceries',
    expected: {
      text: 'Buy groceries',
      dateDetected: false
    }
  },
  {
    name: 'Empty input',
    input: '',
    expected: {
      text: '',
      dateDetected: false
    }
  },
  {
    name: 'Whitespace only',
    input: '   ',
    expected: {
      text: '',
      dateDetected: false
    }
  },
  {
    name: 'Special characters',
    input: 'Call John & co. tomorrow!',
    expected: {
      text: 'Call John & co.',
      dateDetected: true
    }
  },
  {
    name: 'All caps input',
    input: 'CALL MOM TOMORROW AT 5PM',
    expected: {
      text: 'CALL MOM',
      dateDetected: true
    }
  },
  {
    name: 'Multiple priorities - first wins',
    input: 'Critical urgent meeting tomorrow',
    expected: {
      text: 'meeting',
      priority: 'high'
    }
  },
  {
    name: 'Very long input',
    input: 'The very important and critical urgent task that needs to be done with my manager John at the office building B tomorrow at exactly 3:30 pm for the quarterly review meeting discussion about the new project proposal',
    expected: {
      priority: 'high',
      dateDetected: true
    }
  }
]

// ============================================
// SANITIZATION TEST CASES
// ============================================

const sanitizationTestCases = [
  {
    name: 'Normal text',
    input: 'Call mom tomorrow',
    expected: 'Call mom tomorrow'
  },
  {
    name: 'Remove script tags',
    input: 'Call <script>alert("xss")</script> mom',
    expected: 'Call scriptalertxss script mom'
  },
  {
    name: 'Remove quotes',
    input: 'Call "mom" or \'dad\'',
    expected: 'Call mom or dad'
  },
  {
    name: 'Trim whitespace',
    input: '   Call mom   ',
    expected: 'Call mom'
  },
  {
    name: 'Max length truncate',
    input: 'A'.repeat(600),
    expected: 'A'.repeat(500)
  }
]

// ============================================
// AMBIGUITY DETECTION TEST CASES
// ============================================

const ambiguityTestCases = [
  {
    name: 'Time without AM/PM',
    input: 'Meet at 5',
    expectedSuggestions: true,
    expectedType: 'time_ambiguity'
  },
  {
    name: 'No date specified',
    input: 'Call mom',
    expectedSuggestions: true,
    expectedType: 'date_missing'
  },
  {
    name: 'Clear date and time',
    input: 'Meet tomorrow at 5pm',
    expectedSuggestions: false
  }
]

// ============================================
// GMAIL INTEGRATION TEST CASES
// ============================================

const gmailTestCases = [
  {
    name: 'Send test email',
    endpoint: '/api/gmail/test',
    method: 'POST',
    body: {
      email: 'test@gmail.com',
      reminderText: 'Test reminder'
    },
    expectedStatus: 200,
    expectedResponse: { success: true }
  },
  {
    name: 'Create reminder with email',
    endpoint: '/api/reminders/with-email',
    method: 'POST',
    body: {
      reminder: {
        id: 'test-123',
        text: 'Call mom',
        date: new Date(Date.now() + 3600000).toISOString(),
        priority: 'high',
        emailEnabled: true,
        alarmEnabled: true
      },
      userEmail: 'user@gmail.com'
    },
    expectedStatus: 200,
    expectedResponse: { success: true }
  },
  {
    name: 'Update reminder and reschedule',
    endpoint: '/api/reminders/test-123',
    method: 'PATCH',
    body: {
      reminder: {
        id: 'test-123',
        text: 'Call mom later',
        date: new Date(Date.now() + 7200000).toISOString()
      },
      userEmail: 'user@gmail.com'
    },
    expectedStatus: 200
  },
  {
    name: 'Delete reminder and cancel email',
    endpoint: '/api/reminders/test-123',
    method: 'DELETE',
    expectedStatus: 200,
    expectedResponse: { success: true }
  },
  {
    name: 'Get delivery status',
    endpoint: '/api/reminders/test-123/delivery-status',
    method: 'GET',
    expectedStatus: 200,
    expectedResponse: { reminderId: 'test-123' }
  }
]

// ============================================
// TEST RUNNER
// ============================================

export class TestRunner {
  constructor() {
    this.results = {
      nlp: [],
      sanitization: [],
      ambiguity: [],
      gmail: []
    }
  }

  /**
   * Run all NLP tests
   */
  async runNLPTests() {
    console.log('\n🧪 Running NLP Parser Tests...\n')

    for (const testCase of nlpTestCases) {
      try {
        const result = enhancedNLPParser(testCase.input)

        const passed =
          (testCase.expected.text === undefined || result.text === testCase.expected.text) &&
          (testCase.expected.priority === undefined || result.priority === testCase.expected.priority) &&
          (testCase.expected.category === undefined || result.category === testCase.expected.category) &&
          (testCase.expected.dateDetected === undefined ||
            (testCase.expected.dateDetected ? result.date !== null : result.date === null)) &&
          (testCase.expected.recurring === undefined || result.recurring === testCase.expected.recurring)

        const testResult = {
          name: testCase.name,
          input: testCase.input,
          passed,
          result,
          expected: testCase.expected
        }

        this.results.nlp.push(testResult)

        console.log(`${passed ? '✅' : '❌'} ${testCase.name}`)
        if (!passed) {
          console.log(`   Input: "${testCase.input}"`)
          console.log(`   Expected: ${JSON.stringify(testCase.expected)}`)
          console.log(`   Got: ${JSON.stringify(result)}`)
        }
      } catch (error) {
        console.log(`❌ ${testCase.name} - Error: ${error.message}`)
        this.results.nlp.push({
          name: testCase.name,
          passed: false,
          error: error.message
        })
      }
    }
  }

  /**
   * Run sanitization tests
   */
  runSanitizationTests() {
    console.log('\n🧹 Running Sanitization Tests...\n')

    for (const testCase of sanitizationTestCases) {
      const result = sanitizeInput(testCase.input)
      const passed = result === testCase.expected

      const testResult = {
        name: testCase.name,
        input: testCase.input,
        passed,
        result,
        expected: testCase.expected
      }

      this.results.sanitization.push(testResult)

      console.log(`${passed ? '✅' : '❌'} ${testCase.name}`)
      if (!passed) {
        console.log(`   Expected: "${testCase.expected}"`)
        console.log(`   Got: "${result}"`)
      }
    }
  }

  /**
   * Run ambiguity detection tests
   */
  runAmbiguityTests() {
    console.log('\n🤔 Running Ambiguity Detection Tests...\n')

    for (const testCase of ambiguityTestCases) {
      const suggestions = getAmbiguitySuggestions(testCase.input)
      const hasSuggestions = suggestions.length > 0
      const correctType = !testCase.expectedSuggestions ||
        suggestions.some(s => s.type === testCase.expectedType)

      const passed = hasSuggestions === testCase.expectedSuggestions && correctType

      const testResult = {
        name: testCase.name,
        input: testCase.input,
        passed,
        suggestions,
        expected: testCase
      }

      this.results.ambiguity.push(testResult)

      console.log(`${passed ? '✅' : '❌'} ${testCase.name}`)
      if (!passed) {
        console.log(`   Input: "${testCase.input}"`)
        console.log(`   Has suggestions: ${hasSuggestions} (expected: ${testCase.expectedSuggestions})`)
        if (suggestions.length > 0) {
          console.log(`   Type: ${suggestions[0].type}`)
        }
      }
    }
  }

  /**
   * Run Gmail API tests (requires running server)
   */
  async runGmailTests(baseUrl = 'http://localhost:3001') {
    console.log('\n📧 Running Gmail Integration Tests...\n')
    console.log('⚠️  Make sure backend server is running at:', baseUrl)

    for (const testCase of gmailTestCases) {
      try {
        const options = {
          method: testCase.method
        }

        if (testCase.body) {
          options.headers = { 'Content-Type': 'application/json' }
          options.body = JSON.stringify(testCase.body)
        }

        const response = await fetch(`${baseUrl}${testCase.endpoint}`, options)
        const data = await response.json()

        const statusMatch = response.status === testCase.expectedStatus
        const responseMatch = !testCase.expectedResponse ||
          Object.entries(testCase.expectedResponse).every(
            ([key, value]) => data[key] === value
          )

        const passed = statusMatch && responseMatch

        const testResult = {
          name: testCase.name,
          endpoint: testCase.endpoint,
          passed,
          status: response.status,
          response: data
        }

        this.results.gmail.push(testResult)

        console.log(`${passed ? '✅' : '❌'} ${testCase.name}`)
        if (!passed) {
          console.log(`   Status: ${response.status} (expected: ${testCase.expectedStatus})`)
          if (!responseMatch) {
            console.log(`   Response: ${JSON.stringify(data)}`)
          }
        }
      } catch (error) {
        console.log(`❌ ${testCase.name} - Error: ${error.message}`)
        this.results.gmail.push({
          name: testCase.name,
          passed: false,
          error: error.message
        })
      }
    }
  }

  /**
   * Get test summary
   */
  getSummary() {
    const allResults = [
      ...this.results.nlp,
      ...this.results.sanitization,
      ...this.results.ambiguity,
      ...this.results.gmail
    ]

    const passed = allResults.filter(r => r.passed).length
    const total = allResults.length
    const percentage = ((passed / total) * 100).toFixed(1)

    return {
      total,
      passed,
      failed: total - passed,
      percentage,
      breakdown: {
        nlp: {
          total: this.results.nlp.length,
          passed: this.results.nlp.filter(r => r.passed).length
        },
        sanitization: {
          total: this.results.sanitization.length,
          passed: this.results.sanitization.filter(r => r.passed).length
        },
        ambiguity: {
          total: this.results.ambiguity.length,
          passed: this.results.ambiguity.filter(r => r.passed).length
        },
        gmail: {
          total: this.results.gmail.length,
          passed: this.results.gmail.filter(r => r.passed).length
        }
      }
    }
  }

  /**
   * Print final report
   */
  printReport() {
    const summary = this.getSummary()

    console.log('\n' + '='.repeat(50))
    console.log('📊 TEST SUMMARY REPORT')
    console.log('='.repeat(50))

    console.log(`\n✨ Overall: ${summary.passed}/${summary.total} tests passed (${summary.percentage}%)`)

    console.log('\n📋 Breakdown:')
    console.log(`  NLP Parser: ${summary.breakdown.nlp.passed}/${summary.breakdown.nlp.total} ✓`)
    console.log(`  Sanitization: ${summary.breakdown.sanitization.passed}/${summary.breakdown.sanitization.total} ✓`)
    console.log(`  Ambiguity: ${summary.breakdown.ambiguity.passed}/${summary.breakdown.ambiguity.total} ✓`)
    console.log(`  Gmail API: ${summary.breakdown.gmail.passed}/${summary.breakdown.gmail.total} ✓`)

    console.log('\n' + '='.repeat(50))
  }
}

// ============================================
// USAGE
// ============================================

// Run tests
const runner = new TestRunner()

await runner.runNLPTests()
runner.runSanitizationTests()
runner.runAmbiguityTests()
// await runner.runGmailTests('http://localhost:3001')  // Uncomment when backend ready

runner.printReport()
