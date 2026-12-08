import { motion } from 'framer-motion'

const stats = [
  { value: '1+',     label: 'Year Production\nExperience' },
  { value: '<500ms', label: 'Voice AI\nLatency' },
  { value: '2×',     label: 'Patent\nCo-Applicant' },
  { value: '1000+',  label: 'GitaVerse\nUsers' },
]

const features = [
  {
    icon: '⚡',
    title: 'Real-time Voice AI',
    desc: 'End-to-end conversational AI pipelines with sub-500ms latency — Python, FastAPI, WebRTC, Deepgram, LangChain, and Docker.',
  },
  {
    icon: '🛠',
    title: 'Full-Stack Engineer',
    desc: 'Production systems across Python, .NET Core, Flutter, and React. 2× Patent Co-Applicant with published research in Computer Vision & NLP.',
  },
  {
    icon: '📱',
    title: 'Leading GitaVerse',
    desc: '1,000+ users · 400+ active — spiritual voice AI app live on Google Play Store & App Store.',
  },
]

export default function About() {
  return (
    <section id="about" className="py-24 sm:py-32 px-4 sm:px-8 lg:px-16" style={{ background: 'var(--bg-subtle)' }}>
      <div className="max-w-6xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-14"
        >
          <div className="section-eyebrow">
            <motion.span
              className="section-eyebrow-line"
              initial={{ width: 0 }}
              whileInView={{ width: 32 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            />
            <span className="section-eyebrow-num">01 — About</span>
            <motion.span
              className="section-eyebrow-line"
              initial={{ width: 0 }}
              whileInView={{ width: 32 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            />
          </div>
          <h2 className="section-title">Who I Am</h2>
        </motion.div>

        <div className="grid lg:grid-cols-[1fr_260px] gap-12 lg:gap-16 items-start">
          {/* Left: opener + feature rows */}
          <div className="flex flex-col gap-8">
            {/* Opener */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.08, duration: 0.5 }}
              style={{
                fontSize: 'clamp(1rem, 1.5vw, 1.15rem)',
                color: 'var(--text)',
                lineHeight: 1.75,
                fontWeight: 400,
              }}
            >
              I'm a{' '}
              <span style={{ color: 'var(--accent)', fontWeight: 700 }}>
                Software Development Engineer
              </span>{' '}
              with 1+ year of production experience — I build AI systems that ship, scale, and
              actually work in the real world.
            </motion.p>

            {/* Feature rows */}
            <div className="flex flex-col gap-0">
              {features.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 + i * 0.1, duration: 0.45 }}
                  className="flex gap-5 py-5"
                  style={{
                    borderBottom: i < features.length - 1 ? '1px solid var(--border)' : 'none',
                  }}
                >
                  {/* Accent line + icon */}
                  <div className="flex flex-col items-center gap-2 pt-0.5" style={{ minWidth: 36 }}>
                    <span
                      style={{
                        width: 3,
                        height: 32,
                        borderRadius: 2,
                        background: 'var(--accent)',
                        opacity: 0.7,
                        display: 'block',
                      }}
                    />
                    <span style={{ fontSize: '1.1rem', lineHeight: 1 }}>{f.icon}</span>
                  </div>

                  {/* Text */}
                  <div className="flex flex-col gap-1">
                    <span
                      style={{
                        fontSize: '0.95rem',
                        fontWeight: 700,
                        color: 'var(--text)',
                        letterSpacing: '-0.01em',
                      }}
                    >
                      {f.title}
                    </span>
                    <span
                      style={{
                        fontSize: '0.875rem',
                        color: 'var(--text-muted)',
                        lineHeight: 1.7,
                      }}
                    >
                      {f.desc}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right: stat cards */}
          <div className="grid grid-cols-2 gap-3">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + i * 0.08, duration: 0.45 }}
                className="card card-spotlight flex flex-col items-center justify-center text-center gap-1 py-6 px-3"
              >
                <span
                  className="font-extrabold tracking-tight"
                  style={{
                    fontSize: 'clamp(1.3rem, 2.5vw, 1.6rem)',
                    color: 'var(--accent)',
                    lineHeight: 1,
                  }}
                >
                  {s.value}
                </span>
                <span
                  className="font-medium whitespace-pre-line"
                  style={{ fontSize: '0.63rem', color: 'var(--text-faint)', lineHeight: 1.4, letterSpacing: '0.03em' }}
                >
                  {s.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
