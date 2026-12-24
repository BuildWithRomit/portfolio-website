import { useRef, useState } from 'react'
import { Reveal } from '@/components/Section'
import { DiscordIcon, SocialIcon } from '@/components/icons'
import { contactEmail, discordUsername, emailLinks, socials, location } from '@/data/portfolio'
import { useCopy } from '@/hooks/useCopy'
import { stageLabel } from '@/lib/sections'

// Web3Forms access key. Deliberately hard-coded rather than read from an env
// var: it is a write-only submit token that ships in the public bundle anyway,
// and inlining it means a missing env var can't silently break the form in
// production the way the old EmailJS setup did.
const ACCESS_KEY = '53536c44-94ee-489d-91a0-62d2c841a3f9'
const ENDPOINT = 'https://api.web3forms.com/submit'

type Status = 'idle' | 'loading' | 'success' | 'error'

/** Link rows in "Elsewhere". Email and Discord are rendered separately above them. */
const CONNECT = socials.map((s) => ({ icon: s.icon, label: s.label, href: s.url }))

export default function Contact() {
  const formRef = useRef<HTMLFormElement>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [emailCopied, copyEmail] = useCopy()
  const [discordCopied, copyDiscord] = useCopy()

  const change = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
    if (status !== 'loading') setStatus('idle')
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.message) return
    setStatus('loading')

    try {
      // Read from the form element so the honeypot below is picked up too.
      const fields = Object.fromEntries(new FormData(formRef.current!))
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          ...fields,
          access_key: ACCESS_KEY,
          from_name: 'romitx.online',
          subject: form.subject || `New message from ${form.name} via romitx.online`,
        }),
      })
      // Web3Forms returns 200 with { success: false } for rejected submissions,
      // so the status code alone isn't enough.
      const data = (await res.json()) as { success?: boolean }
      if (!res.ok || !data.success) throw new Error('Submission rejected')
      setStatus('success')
      setForm({ name: '', email: '', subject: '', message: '' })
    } catch {
      setStatus('error')
    }
  }

  return (
    <section id="contact" className="shell" style={{ padding: '100px 24px 60px' }}>
      <Reveal>
        <div className="panel" style={{ borderRadius: 30, padding: 'clamp(28px,6vw,80px)', backdropFilter: 'blur(14px)' }}>
          <div className="stage">{stageLabel('contact')}</div>

          <div
            className="mono inline-flex items-center"
            style={{ gap: 10, marginTop: 22, padding: '7px 14px', border: '1px solid var(--line)', borderRadius: 999, fontSize: 12, fontWeight: 500, color: 'var(--mute)' }}
          >
            <span className="live-dot"><span /><span /></span>
            Available for work · Replies within 24h
          </div>

          <h2 className="display" style={{ fontSize: 'clamp(36px,5.2vw,68px)', margin: '20px 0 0', maxWidth: 820, textWrap: 'balance' }}>
            Let&apos;s build something <span style={{ color: 'var(--acc)' }}>together.</span>
          </h2>
          <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--mute)', margin: '20px 0 0', maxWidth: 560, textWrap: 'pretty' }}>
            Hiring for an engineering role, or have a product in mind? I help teams ship voice AI and LLM
            features, from prototype to production. Tell me a little about it and I&apos;ll reply within a day.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))', gap: 20, marginTop: 44 }}>
            <form ref={formRef} onSubmit={submit} className="panel-solid flex flex-col" style={{ gap: 18, padding: 28 }}>
              {/* Honeypot — invisible to humans; Web3Forms drops the submission if it is set. */}
              <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" style={{ display: 'none' }} aria-hidden="true" />

              <div style={{ fontSize: 17, fontWeight: 600 }}>Send a message</div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 14 }}>
                <label className="field-label">
                  Name
                  <input name="name" value={form.name} onChange={change} placeholder="Your name" required className="form-input" />
                </label>
                <label className="field-label">
                  Email
                  <input name="email" type="email" value={form.email} onChange={change} placeholder="your@email.com" required className="form-input" />
                </label>
              </div>

              <label className="field-label">
                Subject
                <input name="subject" value={form.subject} onChange={change} placeholder="What's this about?" className="form-input" />
              </label>

              <label className="field-label">
                Message
                <textarea name="message" value={form.message} onChange={change} placeholder="Your message…" rows={5} required className="form-input" />
              </label>

              {status === 'success' && (
                <div className="flex items-center" style={{ gap: 8, fontSize: 14, padding: 12, borderRadius: 12, background: 'rgba(74,222,154,0.08)', color: 'var(--ok)', border: '1px solid rgba(74,222,154,0.25)' }}>
                  ✓ Thanks — your message is in. I&apos;ll get back to you soon.
                </div>
              )}
              {status === 'error' && (
                <div className="flex items-center" style={{ gap: 8, fontSize: 14, padding: 12, borderRadius: 12, background: 'rgba(239,68,68,0.08)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.25)' }}>
                  ! Something went wrong — please email me directly at {contactEmail}
                </div>
              )}

              <button type="submit" disabled={status === 'loading'} className="btn-primary" style={{ padding: '17px 24px', fontSize: 16 }}>
                {status === 'loading' ? 'Sending…' : 'Send message'}
              </button>
            </form>

            <div className="flex flex-col" style={{ gap: 20 }}>
              <div className="panel-solid" style={{ flex: 1, padding: 28 }}>
                <div style={{ fontSize: 17, fontWeight: 600 }}>Elsewhere</div>
                <div className="flex flex-col" style={{ gap: 6, marginTop: 18 }}>
                  {/* Email: a bare mailto does nothing without a mail app, so offer all three routes. */}
                  <div className="connect-row" style={{ alignItems: 'flex-start' }}>
                    <span className="tile" style={{ width: 46, height: 46 }} aria-hidden="true">
                      <span className="mono" style={{ fontSize: 13, fontWeight: 700 }}>@</span>
                    </span>
                    <span style={{ minWidth: 0, flex: 1 }}>
                      <span style={{ display: 'block', fontWeight: 600, fontSize: 16 }}>Email</span>
                      <span style={{ display: 'block', fontSize: 13, color: 'var(--mute)', marginTop: 2, overflowWrap: 'anywhere' }}>{contactEmail}</span>
                      <span className="flex flex-wrap" style={{ gap: 6, marginTop: 10 }}>
                        <a className="connect-action" href={emailLinks.gmail} target="_blank" rel="noopener noreferrer">Gmail ↗</a>
                        <a className="connect-action" href={emailLinks.mailto}>Mail app</a>
                        <button className="connect-action" onClick={() => copyEmail(contactEmail)} aria-live="polite">
                          {emailCopied ? 'Copied ✓' : 'Copy'}
                        </button>
                      </span>
                    </span>
                  </div>

                  <button
                    className="connect-row tint-hover"
                    onClick={() => copyDiscord(discordUsername)}
                    aria-label={`Copy Discord username ${discordUsername}`}
                  >
                    <span className="tile" style={{ width: 46, height: 46 }} aria-hidden="true"><DiscordIcon size={18} /></span>
                    <span style={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
                      <span style={{ display: 'block', fontWeight: 600, fontSize: 16 }}>Discord</span>
                      <span style={{ display: 'block', fontSize: 13, color: 'var(--mute)', marginTop: 2 }}>{discordUsername}</span>
                    </span>
                    <span className="mono" style={{ fontSize: 12, color: 'var(--acc)' }} aria-live="polite">
                      {discordCopied ? 'Copied ✓' : 'Copy'}
                    </span>
                  </button>

                  {CONNECT.map((c) => (
                    <a
                      key={c.label}
                      href={c.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="connect-row tint-hover"
                      aria-label={`${c.label} (opens in a new tab)`}
                    >
                      <span className="tile" style={{ width: 46, height: 46 }} aria-hidden="true">
                        <SocialIcon icon={c.icon} />
                      </span>
                      <span style={{ minWidth: 0, flex: 1, fontWeight: 600, fontSize: 16 }}>{c.label}</span>
                      <span style={{ color: 'var(--acc)' }} aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="panel-solid" style={{ padding: 28 }}>
                <div style={{ fontSize: 17, fontWeight: 600 }}>Location</div>
                <div className="flex items-center justify-between flex-wrap" style={{ gap: 12, marginTop: 10 }}>
                  <span style={{ fontSize: 15, color: 'var(--mute)' }}>{location.label}</span>
                  <span className="mono" style={{ fontSize: 12, color: 'var(--faint)' }}>IST · UTC+5:30</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
