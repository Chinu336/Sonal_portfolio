import { lazy, Suspense, useEffect, useState } from 'react'
import { motion, AnimatePresence, MotionConfig } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Menu, X, Instagram, Mail, ArrowUp } from 'lucide-react'
gsap.registerPlugin(ScrollTrigger)

const Scene = lazy(() => import('./Scene'))
const tilt = e => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - .5) * 14}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 14}deg)` }
const flat = e => { e.currentTarget.style.transform = '' }
const EMAIL = 'sonalagashe05@gmail.com'
const IG = 'https://www.instagram.com/sonal_s_agashe?jplx=YmcwMHZsMzV6cTZz'
const NAV = ['home','about','achievements','portfolio','runway','contact']
const TITLES = ['Super Model of Vidarbha','Miss Glam Maharashtra','Miss Bhandara','Miss Perfect','Miss Maharashtra','Miss Vidarbha']
const PHOTOS = [
  ['lehenga','Traditional','Floral lehenga in the garden'],
  ['nauvari','Traditional','Nauvari drape'],
  ['gown','Runway','Sapphire gown on the ramp'],
  ['drape','Runway','Embellished drape in motion'],
  ['crowning','Pageant','The crowning moment'],
  ['award','Pageant','Certificate, crown and trophy'],
]
const BOOKINGS = ['Fashion Shows','Ramp Walks','Brand Collaborations','Brand Endorsements','Professional Photoshoots','Beauty Campaigns','Pageant Events','Guest Appearances','Modelling Assignments']
const src = n => `/photos/${n}.jpg`

function Booking() {
  const [state, setState] = useState('idle')
  async function send(e) {
    e.preventDefault()
    const form = e.currentTarget
    const key = import.meta.env.VITE_WEB3FORMS_KEY
    if (!key) return setState('unset')
    setState('sending')
    try {
      const body = new FormData(form)
      body.append('access_key', key)
      body.append('subject', 'New booking enquiry')
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', body })
      if (!(await r.json()).success) throw new Error()
      form.reset(); setState('sent')
    } catch { setState('error') }
  }
  const msg = { sent: 'Enquiry sent. Thank you.', error: `Your enquiry was not sent. Try again or email ${EMAIL}.`, unset: `The form is not connected yet, so nothing was sent. Email ${EMAIL} instead.` }[state]
  const field = (name, label, type = 'text', required) =>
    <label className="block text-grey">{label}<input name={name} type={type} required={required} className="text-ivory" /></label>
  return (
    <form onSubmit={send} className="grid md:grid-cols-2 gap-6 mt-10">
      {field('name','Full name','text',true)}
      {field('email','Email address','email',true)}
      {field('phone','Phone number','tel')}
      {field('company','Company or organisation')}
      <label className="text-grey">Event or collaboration type
        <select name="type" required className="text-ivory"><option value="">Choose one</option>{BOOKINGS.map(b => <option key={b}>{b}</option>)}</select>
      </label>
      {field('event_date','Event date','date')}
      <label className="md:col-span-2 text-grey">Message<textarea name="message" rows="4" required minLength="10" className="text-ivory" /></label>
      <div className="md:col-span-2">
        <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send enquiry'}</button>
        <p role="status" className="mt-4 text-gold">{msg}</p>
      </div>
    </form>
  )
}

export default function App() {
  const [menu, setMenu] = useState(false)
  const [solid, setSolid] = useState(false)
  const [filter, setFilter] = useState('All')
  const [open, setOpen] = useState(null)
  const [loading, setLoading] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 4500)
    const scroll = () => setSolid(window.scrollY > 40)
    const key = e => e.key === 'Escape' && (setOpen(null), setMenu(false))
    addEventListener('scroll', scroll); addEventListener('keydown', key)
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to('.hero-img', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.utils.toArray('.reveal').forEach(el => gsap.from(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } }))
    })
    return () => { clearTimeout(t); removeEventListener('scroll', scroll); removeEventListener('keydown', key); mm.revert() }
  }, [])

  const links = NAV.map(n => <a key={n} href={`#${n}`} onClick={() => setMenu(false)} className="capitalize hover:text-gold">{n}</a>)
  const shown = PHOTOS.filter(p => filter === 'All' || p[1] === filter)

  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={null}><Scene intro={loading} /></Suspense>
      <AnimatePresence>{loading && <motion.div exit={{ opacity: 0 }} className="fixed inset-0 z-[60] flex flex-col items-center justify-end pb-[10svh] text-center">
        <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5, duration: 1.5 }} className="gold3d font-serif text-5xl md:text-7xl">SONAL AGASHE</motion.p>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.5 }} className="font-serif text-xl mt-3">The face. The grace. The crown.</motion.p>
        <button onClick={() => setLoading(false)} className="mt-6 text-grey underline">Skip intro</button>
      </motion.div>}</AnimatePresence>

      <header className={`fixed inset-x-0 top-0 z-30 flex justify-between items-center px-[6vw] py-4 transition ${solid ? 'bg-ink/90 border-b border-gold/40' : ''}`}>
        <a href="#home" className="font-serif text-3xl text-gold">SA</a>
        <nav className="hidden md:flex gap-8 text-sm">{links}</nav>
        <button className="md:hidden" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button>
      </header>
      {menu && <motion.nav initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-20 bg-ink flex flex-col items-center justify-center gap-6 font-serif text-4xl">{links}</motion.nav>}

      <main className="relative z-10">
        <section id="home" className="relative min-h-svh flex items-end md:items-center overflow-hidden !py-16">
          <div onPointerMove={tilt} onPointerLeave={flat} className="absolute inset-0 md:left-[52%] md:top-24 md:bottom-10 md:right-[5vw] frame transition-transform">
            <img src={src('lehenga')} alt="Sonal Agashe in a floral lehenga" className="hero-img w-full h-full object-cover object-top" />
            <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-ink via-ink/30 to-transparent" />
          </div>
          <motion.div initial="a" animate="b" transition={{ staggerChildren: .2, delayChildren: loading ? 4.5 : 0 }} className="relative">
            {[
              <h1 className="gold3d font-serif text-[clamp(4rem,11vw,10rem)] leading-[.85] text-gold">Sonal<br/>Agashe</h1>,
              <p className="mt-6 font-serif text-2xl md:text-3xl">The face. The grace. The crown.</p>,
              <p className="text-grey mt-2">Model, pageant title holder and fashion icon.<br/>Beyond beauty, beyond the crown.</p>,
              <div className="mt-8 flex flex-wrap gap-4"><a href="#about" className="btn">Explore my world</a><a href="#contact" className="btn">Book for collaboration</a></div>,
            ].map((el, i) => <motion.div key={i} variants={{ a: { opacity: 0, y: 30 }, b: { opacity: 1, y: 0 } }}>{el}</motion.div>)}
          </motion.div>
        </section>

        <section id="about" className="grid md:grid-cols-2 gap-12 items-center bg-ivory text-ink">
          <img loading="lazy" src={src('nauvari')} alt="Sonal in a nauvari saree" className="reveal w-full max-w-md" />
          <div className="max-w-xl">
            <h2>Beyond the crown</h2>
            <p className="font-serif text-3xl mb-6">Meet Sonal Agashe.</p>
            <p className="mb-4">Sonal Agashe is an Indian professional fashion model and beauty pageant title holder from Maharashtra. Recognised for her elegance, confidence and passion for fashion, she represents a spirit of ambition, individuality and grace.</p>
            <p className="mb-4">With multiple pageant titles and a growing presence in the fashion world, Sonal continues to express her identity through fashion, beauty, creativity and confidence.</p>
            <p>For her, modelling is more than appearance. It is about expression, personality, confidence and the power to inspire.</p>
            <p className="font-serif italic text-5xl text-wine mt-8">Sonal Agashe</p>
          </div>
        </section>

        <section id="achievements" className="env-royal">
          <h2 className="text-gold">The crown collection</h2>
          <div className="grid md:grid-cols-[1.3fr_1fr] gap-12">
            <ul>{TITLES.map(t => <li key={t} className="border-b border-gold/40 py-5 font-serif text-3xl md:text-5xl hover:text-gold hover:pl-4 transition-all">{t}</li>)}</ul>
            <img loading="lazy" src={src('award')} alt="Sonal receiving a certificate and trophy" className="reveal w-full self-start" />
          </div>
        </section>

        <section id="portfolio">
          <h2>The art of being iconic</h2>
          <div className="flex flex-wrap gap-6 mb-8">{['All','Traditional','Runway','Pageant'].map(c =>
            <button key={c} aria-pressed={filter === c} onClick={() => setFilter(c)} className={filter === c ? 'text-gold border-b border-gold' : 'text-grey'}>{c}</button>)}</div>
          <div className="columns-2 lg:columns-3 gap-4">{shown.map(p =>
            <button key={p[0]} onPointerMove={tilt} onPointerLeave={flat} onClick={() => setOpen(p)} className="frame transition-transform p-2 group block mb-4 w-full text-left break-inside-avoid">
              <span className="block overflow-hidden"><img loading="lazy" src={src(p[0])} alt={p[2]} className="w-full group-hover:scale-105 transition duration-700" /></span>
              <span className="block mt-2 font-serif text-xl text-grey">{p[2]}</span>
            </button>)}</div>
        </section>

        <section id="runway" className="relative overflow-hidden bg-ink/70">
          <div aria-hidden="true" className="floor" />
          <h2>Made for the runway</h2>
          <div className="relative flex gap-8 overflow-x-auto snap-x py-8 [perspective:1000px]">{['gown','drape','crowning'].map(n =>
            <img key={n} loading="lazy" src={src(n)} alt="Sonal on stage" onPointerMove={tilt} onPointerLeave={flat} className="frame transition-transform h-[65svh] max-w-[85vw] object-cover snap-center" />)}</div>
          <p className="text-grey mt-6">Coming soon: fashion shows, ramp walks, designer collaborations, fashion events, modelling assignments and photoshoots.</p>
        </section>

        <section className="grid md:grid-cols-2 gap-10 items-center">
          <div><h2>Style is my signature</h2><p className="font-serif text-3xl text-grey">Traditional elegance, contemporary fashion, glamour, editorial and pageant poise.</p></div>
          <img loading="lazy" src={src('drape')} alt="Sonal in an embellished drape" className="reveal w-full max-w-md justify-self-end" />
        </section>

        <section id="contact" className="bg-ink/60">
          <h2 className="text-gold">Let’s create something iconic</h2>
          <p className="max-w-xl">Available for fashion shows, brand collaborations, professional photoshoots and modelling assignments. Based in Maharashtra, India.</p>
          <div className="flex flex-wrap gap-4 mt-8">
            <a className="btn" href={`mailto:${EMAIL}`}><Mail className="inline mr-2" size={18}/>{EMAIL}</a>
            <a className="btn" href={IG} target="_blank" rel="noreferrer"><Instagram className="inline mr-2" size={18}/>Follow the journey @sonal_s_agashe</a>
          </div>
          <Booking />
        </section>
      </main>

      <footer className="relative z-10 bg-ink/80 px-[6vw] py-16 text-center">
        <p className="font-serif text-6xl text-gold">SA</p>
        <p className="font-serif text-3xl mt-4">Sonal Agashe</p>
        <p className="text-grey mt-2">The face. The grace. The crown.<br/>Beyond beauty, beyond the crown.</p>
        <nav className="flex flex-wrap justify-center gap-6 my-8 text-sm">{links}</nav>
        <p className="text-sm"><a href={IG}>Instagram</a>, <a href={`mailto:${EMAIL}`}>{EMAIL}</a>, Maharashtra, India</p>
        <p className="text-xs text-grey mt-6">© 2026 Sonal Agashe. All rights reserved.</p>
        <a href="#home" aria-label="Back to top" className="btn mt-8"><ArrowUp size={18}/></a>
      </footer>

      {open && <div role="dialog" aria-modal="true" aria-label={open[2]} onClick={() => setOpen(null)} className="fixed inset-0 z-40 bg-ink/95 flex flex-col items-center justify-center p-6">
        <button autoFocus aria-label="Close" className="absolute top-6 right-6"><X/></button>
        <motion.img initial={{ opacity: 0, scale: .95 }} animate={{ opacity: 1, scale: 1 }} src={src(open[0])} alt={open[2]} className="max-h-[85svh] object-contain" />
        <p className="font-serif text-xl mt-3">{open[2]}</p>
      </div>}
    </MotionConfig>
  )
}
