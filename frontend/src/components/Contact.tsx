import { useRef, useState } from 'react'
import { Reveal } from '@/components/Section'
import { GithubIcon, LinkedinIcon } from '@/components/icons'
import { contactEmail, socials, location } from '@/data/portfolio'
import { stageLabel } from '@/lib/sections'
import { useScene } from '@/scene/context'

// Web3Forms access key. Deliberately hard-coded rather than read from an env
// var: it is a write-only submit token that ships in the public bundle anyway,
// and inlining it means a missing env var can't silently break the form in
// production the way the old EmailJS setup did.
const ACCESS_KEY = '53536c44-94ee-489d-91a0-62d2c841a3f9'
const ENDPOINT = 'https://api.web3forms.com/submit'

type Status = 'idle' | 'loading' | 'success' | 'error'

const CONNECT = [
  { short: '@', label: 'Email', sub: contactEmail, href: `mailto:${contactEmail}` },
  ...socials.map((s) => ({
    short: s.icon === 'github' ? 'GH' : s.icon === 'linkedin' ? 'in' : '</>',
    label: s.label,
    sub: '',
    href: s.url,
  })),
]

function ConnectGlyph({ short }: { short: string }) {
  if (short === 'GH') return <GithubIcon size={18} />
  if (short === 'in') return <LinkedinIcon size={18} />
  return <span className="mono" style={{ fontSize: 13, fontWeight: 700 }}>{short}</span>
}

export default function Contact() {
  const formRef = useRef<HTMLFormElement>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const { burst } = useScene()

  const change = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
    if (status !== 'loading') setStatus('idle')
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.message) return
    setStatus('loading')

    const button = e.currentTarget.querySelector('button[type=submit]')
    if (button) {
      const r = button.getBoundingClientRect()
      burst(r.left + r.width / 2, r.top + r.height / 2, 1.2)
    }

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
            style={{ gap: 10, marginTop: 22, padding: '8px 14px', border: '1px solid var(--line)', borderRadius: 999, fontSize: 12, fontWeight: 500, letterSpacing: '0.1em', color: 'var(--ink)' }}
          >
            <span className="live-dot"><span /><span /></span>
            AVAILABLE FOR WORK · REPLIES WITHIN 24H
          </div>

          <h2 className="display" style={{ fontSize: 'clamp(40px,7vw,100px)', lineHeight: 0.92, margin: '20px 0 0', maxWidth: 1000 }}>
            Ready for <span style={{ color: 'var(--acc)' }}>liftoff?</span>
          </h2>
          <p style={{ fontSize: 18, color: 'var(--mute)', margin: '20px 0 0', maxWidth: 520, textWrap: 'pretty' }}>
            Have a product in mind? I help teams ship voice AI and LLM features, from prototype to production.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))', gap: 20, marginTop: 44 }}>
            <form ref={formRef} onSubmit={submit} className="panel-solid flex flex-col" style={{ gap: 18, padding: 28 }}>
              {/* Honeypot — invisible to humans; Web3Forms drops the submission if it is set. */}
              <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" style={{ display: 'none' }} aria-hidden="true" />

              <div className="mono" style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.24em', color: 'var(--mute)' }}>
                TRANSMISSION
              </div>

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
                  ✓ Transmission received. I&apos;ll get back to you soon.
                </div>
              )}
              {status === 'error' && (
                <div className="flex items-center" style={{ gap: 8, fontSize: 14, padding: 12, borderRadius: 12, background: 'rgba(239,68,68,0.08)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.25)' }}>
                  ! Transmission failed — email me directly at {contactEmail}
                </div>
              )}

              <button type="submit" disabled={status === 'loading'} className="btn-primary" style={{ padding: '17px 24px', fontSize: 16 }}>
                {status === 'loading' ? 'Sending…' : '➤ Send Message'}
              </button>
            </form>

            <div className="flex flex-col" style={{ gap: 20 }}>
              <div className="panel-solid" style={{ flex: 1, padding: 28 }}>
                <div className="mono" style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.24em', color: 'var(--mute)' }}>
                  CONNECT
                </div>
                <div className="flex flex-col" style={{ gap: 6, marginTop: 18 }}>
                  {CONNECT.map((c) => (
                    <a
                      key={c.label}
                      href={c.href}
                      target={c.href.startsWith('mailto') ? undefined : '_blank'}
                      rel="noopener noreferrer"
                      className="tint-hover flex items-center"
                      style={{ gap: 16, padding: 10, margin: '0 -10px', borderRadius: 14, color: 'var(--ink)' }}
                    >
                      <span className="tile" style={{ width: 46, height: 46 }}>
                        <ConnectGlyph short={c.short} />
                      </span>
                      <span style={{ minWidth: 0, flex: 1 }}>
                        <span style={{ display: 'block', fontWeight: 600, fontSize: 16 }}>{c.label}</span>
                        {c.sub && (
                          <span style={{ display: 'block', fontSize: 13, color: 'var(--mute)', marginTop: 2, overflowWrap: 'anywhere' }}>
                            {c.sub}
                          </span>
                        )}
                      </span>
                      <span style={{ color: 'var(--acc)' }}>↗</span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="panel-solid" style={{ padding: 28 }}>
                <div className="mono" style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.24em', color: 'var(--mute)' }}>
                  GROUND STATION
                </div>
                <div className="flex items-center justify-between flex-wrap" style={{ gap: 12, marginTop: 14 }}>
                  <span style={{ fontSize: 17 }}>{location.label}</span>
                  <span className="mono" style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.12em', color: 'var(--acc)' }}>
                    {location.coords}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
