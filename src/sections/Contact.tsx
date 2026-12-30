import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, ArrowUpRight, Github, Linkedin, Phone, Send } from 'lucide-react'
import { profile } from '../data/profile'
import './Contact.css'

export default function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [feedback, setFeedback] = useState('')

  function handleBack() {
    if (window.history.state?.sectionId) {
      window.history.back()
    } else {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanSubject = subject.trim() || `Hello from ${name.trim() || 'your portfolio'}`
    const bodyLines = [
      message.trim(),
      '',
      '—',
      name.trim() ? `From: ${name.trim()}` : '',
      email.trim() ? `Reply to: ${email.trim()}` : '',
    ].filter(Boolean)

    const mailtoUrl =
      `mailto:${profile.email}` +
      `?subject=${encodeURIComponent(cleanSubject)}` +
      `&body=${encodeURIComponent(bodyLines.join('\n'))}`

    window.location.href = mailtoUrl
    setFeedback('Opening your email app with your postcard ready to send.')
  }

  return (
    <section id="contact" className="contact-postcard-page" aria-labelledby="contact-heading">
      <button type="button" className="cp-back" onClick={handleBack}>
        <ArrowLeft size={18} strokeWidth={1.6} aria-hidden="true" />
        <span>Back to portfolio</span>
      </button>

      <header className="cp-header">
        <h2 id="contact-heading" className="cp-title">
          Get in touch<span className="cp-dot">.</span>
        </h2>
      </header>

      <div className="cp-card">
        <div className="cp-art-pane">
          <img
            src="/images/contact-postcard-art.jpg"
            alt={`Vintage sumi-e postcard with crane stamp, riverside village, vermilion arched bridge, ${profile.name}, ${profile.location}`}
            className="cp-art"
          />
        </div>

        <form className="cp-form-pane" onSubmit={handleSubmit}>
          <div className="cp-form-grid">
            <div className="cp-field">
              <label htmlFor="contact-name">Your name</label>
              <input
                id="contact-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={event => setName(event.target.value)}
                required
              />
            </div>

            <div className="cp-field">
              <label htmlFor="contact-email">Email address</label>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={event => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="cp-field cp-field--full">
              <label htmlFor="contact-subject">Subject</label>
              <input
                id="contact-subject"
                type="text"
                value={subject}
                onChange={event => setSubject(event.target.value)}
                required
              />
            </div>

            <div className="cp-field cp-field--full cp-field--message">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                value={message}
                onChange={event => setMessage(event.target.value)}
                required
              />
            </div>
          </div>

          <div className="cp-actions">
            <nav className="cp-links" aria-label="Contact links">
              <a className="cp-phone" href={'tel:' + profile.phone.replace(/\s/g, '')}>
                <span className="cp-social-icon cp-social-icon--round" aria-hidden="true">
                  <Phone size={14} strokeWidth={2.1} />
                </span>
                <span>{profile.phone}</span>
              </a>
              <a href={profile.github} target="_blank" rel="noopener noreferrer">
                <span className="cp-social-icon cp-social-icon--round" aria-hidden="true">
                  <Github size={15} strokeWidth={2.1} />
                </span>
                <span>GitHub</span>
                <ArrowUpRight size={14} strokeWidth={1.7} aria-hidden="true" />
              </a>
              <span className="cp-divider" aria-hidden="true" />
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                <span className="cp-social-icon cp-social-icon--square" aria-hidden="true">
                  <Linkedin size={13} strokeWidth={2.1} />
                </span>
                <span>LinkedIn</span>
                <ArrowUpRight size={14} strokeWidth={1.7} aria-hidden="true" />
              </a>
            </nav>
            <button type="submit" className="cp-send">
              <Send size={16} strokeWidth={1.9} aria-hidden="true" />
              <span>Send message</span>
            </button>
          </div>
          {feedback && <p className="cp-feedback" role="status">{feedback}</p>}
        </form>
      </div>

      {/* Delicate sumi-e ink wave accents along bottom corners */}
      <svg className="cp-corner-waves" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <g fill="none" stroke="#6b6258" strokeOpacity="0.28" strokeWidth="1.2">
          <path d="M -20 34 C 48 28, 72 68, 128 76 C 186 84, 212 108, 286 122" />
          <path d="M -20 50 C 44 46, 68 84, 126 92 C 178 100, 204 114, 250 124" />
          <path d="M -20 68 C 38 66, 62 98, 114 106 C 156 112, 178 120, 210 126" />
          <path d="M 1460 36 C 1388 30, 1344 74, 1272 82 C 1210 90, 1168 110, 1084 124" />
          <path d="M 1460 54 C 1392 50, 1352 90, 1284 98 C 1226 105, 1190 116, 1124 126" />
          <path d="M 1460 72 C 1398 70, 1362 102, 1300 110 C 1252 116, 1218 122, 1172 128" />
        </g>
      </svg>
    </section>
  )
}
