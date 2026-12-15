import { Link } from 'react-router-dom'

const concepts: [string, string, string, string][] = [
  [
    '👁️',
    'Visual perception',
    'Dark text on white cards, easy-to-read inputs, large buttons, and a green box for success vs. a red box for errors.',
    'Clear, high-contrast visuals let users read and find controls without effort.',
  ],
  [
    '📳',
    'Haptic feedback',
    'A short vibration pattern when registration succeeds, and a light pulse when a map pin is tapped (on supported Android phones).',
    'A physical buzz confirms the action worked without the user having to look for it.',
  ],
  [
    '🔔',
    'Auditory perception',
    'A short, quiet two-tone chime plays after successful registration.',
    "Sound gives a second, non-visual confirmation, kept brief so it doesn't annoy.",
  ],
  [
    '👆',
    'Tactile perception',
    'Full-width buttons and big, rounded map pins sized for a thumb; buttons shrink slightly while pressed.',
    'Touch targets that are easy to hit and respond to the finger feel reliable.',
  ],
  [
    '🧲',
    'Proximity',
    "Each label sits right above its input, fields are grouped inside one card, and each spot's map button sits inside that spot's card.",
    'Things placed close together are seen as belonging together.',
  ],
  [
    '🎨',
    'Similarity',
    'Register and Login share the same blue primary button, card, and input style. Green always means success or go.',
    'Elements that look alike are understood to work alike, so users learn the app once.',
  ],
  [
    '➡️',
    'Continuity',
    'Fields flow top to bottom in one column: Register, success message, Login, Dashboard, Logout.',
    'A smooth, logical path guides the eye and the task from start to finish.',
  ],
  [
    '🎯',
    'Selective attention',
    'On success, a single pop-up dims the background and shows one message. It never appears on errors.',
    'Removing other distractions lets the one important message get noticed.',
  ],
  [
    '🧩',
    'Bottom-up processing',
    'Colour, shape, and contrast are recognisable before reading: rounded buttons vs. boxed inputs, green vs. red alerts.',
    'Users build understanding from raw visual details like colour and shape.',
  ],
  [
    '💭',
    'Top-down processing',
    '✉️ for email, 🔒 for password, 👤 for name, 📍 for map pins, 🚪 for logout.',
    'Familiar symbols and conventions let users use what they already know to predict what a control does.',
  ],
]

export default function Design() {
  return (
    <div className="design-page">
      <h1>💡 About this design</h1>
      <p className="design-intro">
        Cebu Laag Map applies these cognitive psychology concepts. Each card
        shows where it appears in the app and why it helps.
      </p>

      {concepts.map(([icon, name, where, why]) => (
        <div className="concept-card" key={name}>
          <h3>
            {icon} {name}
          </h3>
          <p>
            <strong>In the app:</strong> {where}
          </p>
          <p>
            <strong>Why it helps:</strong> {why}
          </p>
        </div>
      ))}

      <div className="switch-link">
        <Link to="/login">← Back to the app</Link>
      </div>
    </div>
  )
}