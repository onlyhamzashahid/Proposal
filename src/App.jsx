import { useEffect, useState } from 'react'
import './App.css'

const openingLines = [
  'I have a question with a suspiciously good plot.',
  'You + me + one excellent evening?',
  'I was hoping to make your calendar slightly more interesting.',
]

const cheesyLines = [
  'A small message, with excellent timing.',
  'Warning: this envelope contains butterflies.',
  'Chess move: Hamza chooses Reebs. Again.',
  'White roses, lilies, and one very brave question.',
]

const initialForm = {
  name: '',
  email: '',
  plan: '',
  location: '',
  date: '',
  timing: '',
  firstChapter: '',
  consent: '',
  note: '',
}

const questSteps = [
  'Identity',
  'The Plan',
  'The Vibe',
  'The Timing',
  'The Spark',
  'The Final Note',
]

const today = new Date().toISOString().split('T')[0]

function App() {
  const [introPhase, setIntroPhase] = useState(0)
  const [introSeconds, setIntroSeconds] = useState(10)
  const [introLineIndex, setIntroLineIndex] = useState(0)
  const [lineIndex, setLineIndex] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [formStep, setFormStep] = useState(0)
  const [noHovered, setNoHovered] = useState(false)
  const [noPosition, setNoPosition] = useState({ x: 72, y: 72 })
  const [form, setForm] = useState(initialForm)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    const openTimer = window.setTimeout(() => setIntroPhase(1), 1200)
    const revealTimer = window.setTimeout(() => setIntroPhase(2), 3300)
    const lineTimer = window.setInterval(
      () => setIntroLineIndex((current) => (current + 1) % cheesyLines.length),
      2300,
    )
    const countdownTimer = window.setInterval(() => {
      setIntroSeconds((current) => {
        if (current <= 1) {
          setIntroPhase(3)
          return 0
        }
        return current - 1
      })
    }, 1000)

    return () => {
      window.clearTimeout(openTimer)
      window.clearTimeout(revealTimer)
      window.clearInterval(lineTimer)
      window.clearInterval(countdownTimer)
    }
  }, [])

  const moveNoButton = () => {
    setNoPosition({
      x: 14 + Math.random() * 72,
      y: 38 + Math.random() * 48,
    })
  }

  useEffect(() => {
    if (!noHovered) return undefined

    const timer = window.setInterval(moveNoButton, 850)
    return () => window.clearInterval(timer)
  }, [noHovered])

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setSubmitError('')

    const payload = {
      ...form,
      submittedAt: new Date().toISOString(),
      source: 'The Proposal',
    }
    const makeWebhook = import.meta.env.VITE_MAKE_WEBHOOK_URL
    const tallyUrl = import.meta.env.VITE_TALLY_FORM_URL

    try {
      if (makeWebhook) {
        const response = await fetch(makeWebhook, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })

        if (!response.ok) {
          throw new Error(`Submission failed (${response.status})`)
        }
      } else if (tallyUrl) {
        const url = new URL(tallyUrl)
        Object.entries(payload).forEach(([key, value]) => {
          url.searchParams.set(key, value)
        })
        window.open(url.toString(), '_blank', 'noopener,noreferrer')
      }

      await new Promise((resolve) => window.setTimeout(resolve, 1200))
      setSubmitted(true)
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const resetExperience = () => {
    setShowForm(false)
    setSubmitted(false)
    setForm(initialForm)
    setSubmitError('')
    setFormStep(0)
  }

  const requiredForStep = () => {
    const requirements = [
      Boolean(form.name.trim() && form.email.trim()),
      Boolean(form.plan),
      Boolean(form.location),
      Boolean(form.date && form.timing && form.firstChapter.trim()),
      Boolean(form.consent),
      Boolean(form.note.trim()),
    ]
    return requirements[formStep]
  }

  const nextFormStep = () => {
    if (requiredForStep()) {
      setFormStep((current) => Math.min(current + 1, questSteps.length - 1))
    }
  }

  return (
    <main className="page-shell">
      {introPhase < 3 && (
        <div className={`intro-screen phase-${introPhase}`}>
          <div className="intro-stars" aria-hidden="true">
            {Array.from({ length: 14 }, (_, index) => (
              <i
                key={index}
                style={{
                  '--star': index,
                  '--star-x': (index * 73) % 94,
                  '--star-y': (index * 47) % 89,
                }}
              />
            ))}
          </div>

          <div className="intro-copy">
            <p>Reebs, a little message arrived for you...</p>
            <span>From Hamza · With a questionable amount of charm</span>
            <strong key={introLineIndex} className="cheesy-line">
              {cheesyLines[introLineIndex]}
            </strong>
          </div>

          <div className="envelope-wrap" aria-label="An invitation is opening">
            <div className="flower-bunch" aria-hidden="true">
              <div className="flower rose rose-one"><i /><i /><i /><i /><i /></div>
              <div className="flower lily lily-one"><i /><i /><i /><i /><i /></div>
              <div className="flower rose rose-two"><i /><i /><i /><i /><i /></div>
              <div className="flower lily lily-two"><i /><i /><i /><i /><i /></div>
              <div className="stem stem-one" />
              <div className="stem stem-two" />
              <div className="stem stem-three" />
            </div>

            <div className="envelope">
              <div className="envelope-back" />
              <div className="letter">
                <span>For Reebs</span>
                <strong>My favourite move?</strong>
                <p>Choosing you.</p>
                <b>♛</b>
              </div>
              <div className="envelope-front" />
              <div className="envelope-flap" />
              <div className="wax-seal">H</div>
            </div>
          </div>

          <div
            className="intro-timer"
            aria-label={`${introSeconds} seconds until the invitation opens`}
          >
            <div
              className="timer-ring"
              style={{ '--timer-progress': `${introSeconds * 10}%` }}
            >
              <span>{introSeconds}</span>
            </div>
            <p>Making the entrance dramatic…</p>
          </div>

          <button
            type="button"
            className="skip-intro"
            onClick={() => {
              setIntroSeconds(0)
              setIntroPhase(3)
            }}
          >
            Skip the entrance
          </button>
        </div>
      )}

      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="grain" />

      <section className={`experience ${showForm ? 'is-form' : ''}`}>
        {!showForm ? (
          <div className="proposal-view">
            <div className="game-status">
              <div>
                <span>Level 01</span>
                <strong>The First Move</strong>
              </div>
              <div className="status-track">
                <i />
              </div>
              <div className="chess-score">
                <span>Hamza</span>
                <b>♟</b>
                <span>Reebs</span>
              </div>
            </div>

            <div className="eyebrow">
              <span className="eyebrow-dot" />
              A small proposal for a very important person
            </div>

            <div className="hero-copy">
              <p className="kicker">A question, carefully wrapped in charm</p>
              <h1>
                Would you like to go on
                <span> a date with me?</span>
              </h1>
              <p className="intro">
                One evening, excellent conversation, and a reasonable chance of
                us becoming the best story in our group chat.
              </p>
              <div className="chess-note">
                <span>♞</span>
                <p>
                  <strong>Chess rule no. 1:</strong> when the queen is this
                  captivating, even the knight knows when to make the move.
                </p>
              </div>
            </div>

            <div className="line-card" key={lineIndex}>
              <span className="line-label">Opening line</span>
              <p>“{openingLines[lineIndex]}”</p>
              <button
                type="button"
                className="text-button"
                onClick={() =>
                  setLineIndex((current) => (current + 1) % openingLines.length)
                }
              >
                Try another line <span aria-hidden="true">↗</span>
              </button>
            </div>

            <div className="answer-stage">
              <p className="answer-prompt">Choose your adventure</p>
              <div className="board-motif" aria-hidden="true">
                {Array.from({ length: 16 }, (_, index) => <i key={index} />)}
              </div>
              <button
                type="button"
                className="yes-button"
                onClick={() => setShowForm(true)}
              >
                Yes, absolutely <span aria-hidden="true">→</span>
              </button>

              <button
                type="button"
                className="no-button"
                aria-disabled="true"
                tabIndex={-1}
                style={{
                  left: `${noPosition.x}%`,
                  top: `${noPosition.y}%`,
                }}
                onPointerEnter={() => {
                  setNoHovered(true)
                  moveNoButton()
                }}
                onPointerLeave={() => setNoHovered(false)}
                onTouchStart={(event) => {
                  event.preventDefault()
                  moveNoButton()
                }}
                onPointerDown={(event) => event.preventDefault()}
                onClick={(event) => event.preventDefault()}
              >
                No, thank you
              </button>
            </div>

            <p className="tiny-note">
              <span aria-hidden="true">✦</span> The “No” button is shy. It has
              been warned.
            </p>
          </div>
        ) : submitted ? (
          <div className="success-view">
            <div className="kiss-stage" aria-label="A flying kiss is on its way">
              <div className="kiss-kisser" aria-hidden="true">
                <span>♥</span>
              </div>
              <div className="kiss-trail" aria-hidden="true">
                {Array.from({ length: 7 }, (_, index) => (
                  <i key={index} style={{ '--kiss-index': index }} />
                ))}
              </div>
              <div className="kiss-message" aria-hidden="true">
                <span>😘</span>
              </div>
              <div className="kiss-sparkles" aria-hidden="true">
                <i>✦</i>
                <i>♥</i>
                <i>✦</i>
                <i>♥</i>
              </div>
            </div>
            <p className="kicker ending-kicker">Quest complete · You chose the adventure</p>
            <h1 className="ending-title">
              See you soon,
              <span>love.</span>
            </h1>
            <p className="ending-copy">
              The details are on their way. Until our first chapter begins,
              consider this kiss officially delivered.
            </p>
            <button type="button" className="outline-button" onClick={resetExperience}>
              Replay the adventure
            </button>
          </div>
        ) : (
          <div className="form-view">
            <div className="form-sparkles" aria-hidden="true">
              <span>♞</span>
              <span>♥</span>
              <span>✦</span>
            </div>
            <div className="form-header">
              <button type="button" className="back-button" onClick={resetExperience}>
                <span aria-hidden="true">←</span> Back
              </button>
              <p className="step-label">The Date Quest · Move {formStep + 1}</p>
              <h1>Let’s make a plan.</h1>
              <p>
                A few thoughtful questions, because a good date should feel
                intentional—not like a calendar invite.
              </p>
              <div className="form-game-bar">
                <span>{questSteps[formStep]}</span>
                <div className="form-progress" aria-hidden="true">
                  {questSteps.map((step, index) => (
                    <i
                      key={step}
                      className={
                        index < formStep
                          ? 'complete'
                          : index === formStep
                            ? 'active'
                            : ''
                      }
                    />
                  ))}
                </div>
                <small>{formStep + 1} / {questSteps.length}</small>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="quest-card" key={formStep}>
                <div className="quest-card-top">
                  <span>Quest {formStep + 1}</span>
                  <b>{formStep === 4 ? '♥' : '✦'}</b>
                </div>

                {formStep === 0 && (
                  <div className="field-grid">
                    <label>
                      <span>Your name</span>
                      <input
                        required
                        name="name"
                        value={form.name}
                        onChange={updateField}
                        placeholder="The name I should put on the reservation"
                      />
                    </label>
                    <label>
                      <span>Your email</span>
                      <input
                        required
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={updateField}
                        placeholder="For the important details"
                      />
                    </label>
                  </div>
                )}

                {formStep === 1 && (
                  <fieldset>
                    <legend>
                      Which plan has the better plot twist?
                      <small>If you know, you know — plot twist 😏</small>
                    </legend>
                    <div className="option-grid">
                      {[
                        ['movie-at-my-place', 'A movie at my place'],
                        ['long-drive', 'A long drive with no rush'],
                        ['coffee', 'Coffee & a long conversation'],
                        ['sudden-plan', 'A sudden plan — just say go'],
                      ].map(([value, label]) => (
                        <label className="option-card" key={value}>
                          <input
                            required
                            type="radio"
                            name="plan"
                            value={value}
                            checked={form.plan === value}
                            onChange={updateField}
                          />
                          <span className="option-radio" />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}

                {formStep === 2 && (
                  <fieldset>
                    <legend>
                      Which location has better chemistry?
                      <small>Pick the setting for our next move.</small>
                    </legend>
                    <div className="option-grid three">
                      {[
                        ['quiet', 'A quiet place'],
                        ['with-people', 'Somewhere with people'],
                        ['mountains', 'Mountains & fresh air'],
                        ['open-sky', 'Beach / open sky'],
                      ].map(([value, label]) => (
                        <label className="option-card" key={value}>
                          <input
                            required
                            type="radio"
                            name="location"
                            value={value}
                            checked={form.location === value}
                            onChange={updateField}
                          />
                          <span className="option-radio" />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}

                {formStep === 3 && (
                  <div className="field-grid">
                    <label>
                      <span>Your date</span>
                      <input
                        required
                        type="date"
                        name="date"
                        min={today}
                        value={form.date}
                        onChange={updateField}
                      />
                    </label>
                    <label>
                      <span>Your ideal time</span>
                      <select
                        required
                        name="timing"
                        value={form.timing}
                        onChange={updateField}
                      >
                        <option value="">Select a time</option>
                        <option value="12:00">12:00 PM · Lunch energy</option>
                        <option value="15:00">3:00 PM · Afternoon adventure</option>
                        <option value="17:30">5:30 PM · Golden hour</option>
                        <option value="19:00">7:00 PM · Proper evening</option>
                        <option value="21:00">9:00 PM · After-dark chemistry</option>
                        <option value="surprise">Surprise me</option>
                      </select>
                    </label>
                    <label className="full-field">
                      <span>Name our first chapter</span>
                      <input
                        required
                        name="firstChapter"
                        value={form.firstChapter}
                        onChange={updateField}
                        placeholder="Something suitably cinematic"
                      />
                    </label>
                  </div>
                )}

                {formStep === 4 && (
                  <fieldset>
                    <legend>
                      Consent to turn up the heat?
                      <small>
                        Mutual, playful, and always adjustable. No pressure—ever.
                      </small>
                    </legend>
                    <div className="option-grid consent-grid">
                      {[
                        ['full-spark', 'Yes — hand-holding, teasing, and a kiss if the moment feels right'],
                        ['slow-burn', 'A little spark, but let’s take it slow'],
                        ['sweet', 'Keep it sweet for now'],
                      ].map(([value, label]) => (
                        <label className="option-card" key={value}>
                          <input
                            required
                            type="radio"
                            name="consent"
                            value={value}
                            checked={form.consent === value}
                            onChange={updateField}
                          />
                          <span className="option-radio" />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}

                {formStep === 5 && (
                  <label className="full-field">
                    <span>A note for the planner</span>
                    <textarea
                      required
                      name="note"
                      value={form.note}
                      onChange={updateField}
                      placeholder="A favourite place, a dietary detail, or a tiny clue..."
                      rows="4"
                    />
                  </label>
                )}
              </div>

              {submitError && (
                <p className="form-error" role="alert">
                  {submitError}
                </p>
              )}

              <div className="quest-actions">
                {formStep > 0 && (
                  <button
                    type="button"
                    className="quest-back"
                    onClick={() => setFormStep((current) => current - 1)}
                  >
                    ← Previous move
                  </button>
                )}
                {formStep < questSteps.length - 1 ? (
                  <button
                    type="button"
                    className="submit-button"
                    disabled={!requiredForStep()}
                    onClick={nextFormStep}
                  >
                    Lock in this move <span aria-hidden="true">→</span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="submit-button"
                    disabled={submitting || !requiredForStep()}
                  >
                    {submitting ? 'Sending…' : 'Send my answer'}
                    <span aria-hidden="true">✦</span>
                  </button>
                )}
              </div>
              <p className="privacy-note">
                Your answers will only be used to plan a thoughtful evening.
              </p>
            </form>
          </div>
        )}
      </section>

      <footer>
        <span>Made with intention</span>
        <span className="footer-star">✦</span>
        <span>and a little nerve</span>
      </footer>
    </main>
  )
}

export default App
