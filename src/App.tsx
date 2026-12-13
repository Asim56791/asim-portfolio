import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { ArrowDown, ArrowDownRight, ArrowUpRight, Code2, Copy, Menu, X } from 'lucide-react'
import { contactDetails, experience, expertise, navigation, placeholders, projects, services, skills, type Project } from './data'
import { motionConfig as motionTokens } from './motionConfig'

function useMousePosition() {
  const rawX = useMotionValue(-100)
  const rawY = useMotionValue(-100)
  const x = useSpring(rawX, motionTokens.spring)
  const y = useSpring(rawY, motionTokens.spring)
  useEffect(() => {
    const media = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const onMove = (event: PointerEvent) => { rawX.set(event.clientX); rawY.set(event.clientY) }
    const sync = () => media.matches ? window.addEventListener('pointermove', onMove, { passive: true }) : window.removeEventListener('pointermove', onMove)
    sync()
    media.addEventListener('change', sync)
    return () => { media.removeEventListener('change', sync); window.removeEventListener('pointermove', onMove) }
  }, [rawX, rawY])
  return { x, y }
}

function useMagnetic<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const x = useSpring(px, motionTokens.magnetic)
  const y = useSpring(py, motionTokens.magnetic)
  const move = (event: MouseEvent<T>) => {
    const el = ref.current
    if (!el || matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches) return
    const rect = el.getBoundingClientRect()
    px.set((event.clientX - rect.left - rect.width / 2) * 0.15)
    py.set((event.clientY - rect.top - rect.height / 2) * 0.15)
  }
  const reset = () => { px.set(0); py.set(0) }
  return { ref, style: { x, y }, onMouseMove: move, onMouseLeave: reset }
}

function useTilt<T extends HTMLElement>(intensity = 5) {
  const ref = useRef<T>(null)
  const onPointerMove = (event: React.PointerEvent<T>) => {
    if (matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches) return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    el.style.setProperty('--tilt-x', `${-y * intensity}deg`)
    el.style.setProperty('--tilt-y', `${x * intensity}deg`)
  }
  const onPointerLeave = () => {
    ref.current?.style.setProperty('--tilt-x', '0deg')
    ref.current?.style.setProperty('--tilt-y', '0deg')
  }
  return { ref, onPointerMove, onPointerLeave }
}

function CustomCursor() {
  const { x, y } = useMousePosition()
  const [enabled, setEnabled] = useState(false)
  const [label, setLabel] = useState('')
  const [active, setActive] = useState(false)
  useEffect(() => {
    const media = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const update = () => setEnabled(media.matches)
    update(); media.addEventListener('change', update)
    const targetAt = (event: PointerEvent) => {
      const source = event.type === 'pointerout' ? event.relatedTarget as HTMLElement | null : event.target as HTMLElement | null
      const el = source?.closest<HTMLElement>('[data-cursor]')
      setLabel(el?.dataset.cursor ?? '')
      setActive(Boolean(el))
    }
    document.addEventListener('pointerover', targetAt)
    document.addEventListener('pointerout', targetAt)
    return () => { media.removeEventListener('change', update); document.removeEventListener('pointerover', targetAt); document.removeEventListener('pointerout', targetAt) }
  }, [])
  const width = useSpring(useMotionValue(18), motionTokens.cursor)
  useEffect(() => { width.set(active ? (label ? 72 : 38) : 18) }, [active, label, width])
  if (!enabled) return null
  return <motion.div className={`custom-cursor ${active ? 'is-active' : ''}`} style={{ x, y, width }} aria-hidden="true"><i />{active && label && <span>{label}</span>}</motion.div>
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  return <motion.div className="scroll-progress" style={{ scaleX: scrollYProgress, transformOrigin: '0%' }} aria-hidden="true" />
}

function Reveal({ children, className = '', delay = 0, id }: { children: ReactNode; className?: string; delay?: number; id?: string }) {
  const shouldReduceMotion = useReducedMotion()
  return <motion.div id={id} className={className} initial={shouldReduceMotion ? false : { opacity: 0, y: motionTokens.revealOffset }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.14 }} transition={{ duration: motionTokens.duration.reveal, delay, ease: motionTokens.ease }}>{children}</motion.div>
}

function MagneticLink({ children, href, className = '' }: { children: ReactNode; href: string; className?: string }) {
  const magnetic = useMagnetic<HTMLAnchorElement>()
  return <motion.a href={href} className={className} style={magnetic.style} onMouseMove={magnetic.onMouseMove} onMouseLeave={magnetic.onMouseLeave} data-cursor="Say hi">{children}</motion.a>
}

function Header() {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [active, setActive] = useState('home')
  useEffect(() => {
    let previous = window.scrollY
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const current = window.scrollY
        setHidden(current > 160 && current > previous + 2 && !open)
        if (current < 80) setHidden(false)
        const passed = sections.filter((section) => section.getBoundingClientRect().top <= window.innerHeight * 0.34)
        setActive(current < 100 ? 'home' : (passed.at(-1)?.id ?? 'home'))
        previous = current
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    const sections = ['home', 'about', 'projects', 'expertise', 'experience', 'education', 'nexora', 'achievements', 'testimonials', 'contact']
      .map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el))
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) setActive(entry.target.id) }), { rootMargin: '-32% 0px -58% 0px' })
    sections.forEach((section) => observer.observe(section))
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', escape)
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('keydown', escape) }
  }, [open])
  return <motion.header className={`site-header ${hidden && !open ? 'is-hidden' : ''}`} animate={{ y: hidden && !open ? -110 : 0 }} transition={{ duration: motionTokens.duration.header, ease: motionTokens.ease }}>
    <a href="#home" className="wordmark" aria-label="Asim Waqar, back to top">AW<span>.</span></a>
    <span className="header-note">INDEPENDENT BUILDER <i /></span>
    <nav className="desktop-nav" aria-label="Main navigation">{navigation.map((item) => <a key={item.href} href={item.href} className={active === item.href.slice(1) ? 'active' : ''}>{item.label}</a>)}</nav>
    <a href="#contact" className="header-availability"><i /> Available worldwide</a>
    <button className="menu-toggle" type="button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    <motion.nav id="mobile-menu" className="mobile-menu" aria-label="Mobile navigation" aria-hidden={!open} initial={false} animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }} transition={{ duration: motionTokens.duration.panel, ease: motionTokens.ease }}>{navigation.map((item, index) => <motion.a key={item.href} href={item.href} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} initial={false} animate={{ y: open ? 0 : 8, opacity: open ? 1 : 0 }} transition={{ duration: motionTokens.duration.quick, delay: open ? index * motionTokens.delay.stagger : 0 }}>{item.label}<ArrowUpRight size={17} /></motion.a>)}</motion.nav>
  </motion.header>
}

function Hero() {
  const [wink, setWink] = useState(false)
  const shouldReduceMotion = useReducedMotion()
  const hero = useRef<HTMLElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches || !hero.current) return
    const rect = hero.current.getBoundingClientRect()
    hero.current.style.setProperty('--pointer-x', `${((event.clientX - rect.left) / rect.width - 0.5) * 2}`)
    hero.current.style.setProperty('--pointer-y', `${((event.clientY - rect.top) / rect.height - 0.5) * 2}`)
    if (title.current) {
      const box = title.current.getBoundingClientRect()
      const dx = event.clientX - (box.left + box.width / 2)
      const dy = event.clientY - (box.top + box.height / 2)
      title.current.style.setProperty('--title-pull-x', `${Math.max(-5, Math.min(5, -dx / 90))}px`)
      title.current.style.setProperty('--title-pull-y', `${Math.max(-4, Math.min(4, -dy / 100))}px`)
    }
  }
  const reset = () => { hero.current?.style.setProperty('--pointer-x', '0'); hero.current?.style.setProperty('--pointer-y', '0'); title.current?.style.setProperty('--title-pull-x', '0px'); title.current?.style.setProperty('--title-pull-y', '0px') }
  return <section id="home" ref={hero} className="hero" onPointerMove={onPointerMove} onPointerLeave={reset}>
    <div className="hero-topline"><span><i className="status-dot" /> INDEPENDENT BY NATURE</span><span>PAKISTAN · WORLDWIDE <ArrowDownRight size={13} /></span></div>
    <div className="hero-stage">
      <div className="orbit orbit-one" aria-hidden="true" /><div className="orbit orbit-two" aria-hidden="true" />
      <span className="hero-index mono">PERSONAL PORTFOLIO<br />ISSUE Nº 01 — 2026</span>
      <motion.h1 ref={title} className="hero-name" initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: motionTokens.duration.entrance, ease: motionTokens.ease }}>ASIM<br /><span>WAQAR</span></motion.h1>
      <motion.button type="button" aria-label="Tap Asim’s portrait for a small note" className="portrait-wrap" initial={shouldReduceMotion ? false : { clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} transition={{ duration: motionTokens.duration.entrance, delay: motionTokens.delay.portrait, ease: motionTokens.ease }}>
        <motion.img src="/images/asim-waqar.png" alt="Asim Waqar, photographed in profile wearing a cream shalwar kameez" className={wink ? 'portrait wink' : 'portrait'} whileHover={{ scale: 1.025 }} transition={{ duration: motionTokens.duration.hover, ease: motionTokens.ease }} onClick={() => { setWink(true); window.setTimeout(() => setWink(false), motionTokens.timeout.portraitMs) }} />
      </motion.button>
      <span className="portrait-caption">{wink ? 'Still thinking about that idea.' : 'A little more curious every day.'}</span>
      <span className="hero-side-label mono">ENGINEER <b>×</b> FOUNDER <b>×</b> BUILDER</span>
      <motion.div className="hero-intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: motionTokens.duration.reveal, delay: motionTokens.delay.intro, ease: motionTokens.ease }}>
        <span className="eyebrow"><i className="status-dot" /> SOFTWARE ENGINEER & FOUNDER</span>
        <p>Building thoughtful digital experiences and turning ideas into useful products.</p>
        <div className="hero-actions"><MagneticLink href="#projects" className="button button-primary">Explore my work <ArrowDownRight size={16} /></MagneticLink><MagneticLink href="#contact" className="button button-quiet">Get in touch <ArrowUpRight size={16} /></MagneticLink></div>
      </motion.div>
      <span className="hero-coordinate mono">LOCATION /<br />PAKISTAN</span>
    </div>
    <div className="hero-bottomline"><span>SOFTWARE ENGINEER. FOUNDER. DIGITAL PRODUCT BUILDER.</span><a href="#about">SCROLL A LITTLE <ArrowDown size={13} /></a></div>
  </section>
}

function SectionHeading({ index, label, title, dark = false }: { index: string; label: string; title: string; dark?: boolean }) {
  return <div className={`section-heading ${dark ? 'on-dark' : ''}`}><div className="section-index mono">{index} <span>—</span> {label}</div><h2>{title}</h2></div>
}

function About() {
  return <section id="about" className="section about-section">
    <div className="section-grid"><SectionHeading index="01" label="A SHORT INTRODUCTION" title="About" />
      <Reveal className="about-copy"><p className="about-lead">I like being where <span>good ideas</span> meet useful technology.</p><p>I’m a Software Engineering student and founder of Nexora Agency. I’m interested in software development, AI-powered solutions, digital products and modern web experiences. My favourite part is turning a rough idea into something clear, useful and real.</p><div className="about-note"><span className="mono">A SMALL OBSERVATION</span><span>Most good products start with one very ordinary question: “Could this be easier?”</span><ArrowDownRight size={17} /></div></Reveal>
    </div>
    <div className="about-stats"><div><b>01</b><span>PERSON, MANY TABS OPEN</span></div><div><b>∞</b><span>IDEAS STILL IN THE NOTEBOOK</span></div><div><b>PK</b><span>MADE WITH CURIOSITY IN PAKISTAN</span></div></div>
  </section>
}

function ProjectArtwork({ project }: { project: Project }) {
  const tilt = useTilt<HTMLDivElement>(3.2)
  return <div className={`project-art art-${project.visual}`} ref={tilt.ref} onPointerMove={tilt.onPointerMove} onPointerLeave={tilt.onPointerLeave} data-cursor="View" aria-label={`${project.name} interface preview placeholder`}>
    <div className="art-surface"><div className="mock-toolbar"><span className="mock-mark">{project.visual === 'nexora' ? 'N.' : project.name.slice(0, 1)}</span><span>{project.name}</span><span className="mock-toolbar-end"><i /><i /><i /></span></div>
      {project.visual === 'sealed' && <div className="sealed-visual"><span className="mono">A NOTE FROM THE FUTURE</span><div className="sealed-lock"><span className="lock-top" /><span className="lock-body"><span>✳</span></span></div><b>Delivered<br /><em>when it matters.</em></b><span className="tiny-line" /></div>}
      {project.visual === 'shortlist' && <div className="shortlist-visual"><div className="mock-sidebar"><i /><i /><i /><i /></div><div className="shortlist-main"><span className="mono">APPLICATIONS · 2026</span><b>Find the<br />next big idea.</b><div className="shortlist-rows"><i /><i /><i /></div></div><div className="shortlist-stamp">REVIEW<br />IN PROGRESS</div></div>}
      {project.visual === 'dairy' && <div className="dairy-visual"><div className="dairy-copy"><span className="mono">ALFALAH · FARM OS</span><b>Closer to<br />every detail.</b><span className="dairy-button">Today at a glance <ArrowUpRight size={12} /></span></div><div className="dairy-chart"><span>HERD OVERVIEW</span><svg viewBox="0 0 180 90" role="img" aria-label="Decorative rising data line"><path d="M5 74 C28 68 30 40 56 48 S91 54 108 31 S145 42 172 9" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M5 74 C28 68 30 40 56 48 S91 54 108 31 S145 42 172 9 V90 H5Z" fill="currentColor" opacity=".08" /></svg><div><b>Healthy rhythm</b><small>THIS WEEK</small></div></div></div>}
      {project.visual === 'nexora' && <div className="nexora-visual"><span className="mono">NEXORA AGENCY · DESIGN / BUILD / AUTOMATE</span><b>Make room<br />for <em>what’s next.</em></b><span className="nexora-arrow"><ArrowDownRight /></span><div className="nexora-bands"><i /><i /><i /><i /></div></div>}
      <span className="art-index mono">PROJECT {project.number} / PREVIEW STUDY</span>
    </div>
  </div>
}

function ProjectLinks({ project }: { project: Project }) {
  return <div className="project-links">{project.previewUrl ? <a href={project.previewUrl} target="_blank" rel="noreferrer">Live preview <ArrowUpRight size={14} /></a> : <span>Preview details soon <ArrowUpRight size={14} /></span>}{project.githubUrl ? <a href={project.githubUrl} target="_blank" rel="noreferrer">GitHub <Code2 size={14} /></a> : <span>Repository details soon <Code2 size={14} /></span>}</div>
}

function ProjectRow({ project, index }: { project: Project; index: number }) {
  return <Reveal className={`project-row ${index % 2 ? 'reverse' : ''}`} delay={index * motionTokens.delay.projectStagger}>
    <ProjectArtwork project={project} />
    <div className="project-copy"><div className="project-meta mono"><span>{project.category}</span><span>0{index + 1} / 04</span></div><h3>{project.name}</h3><p>{project.description}</p><div className="project-stack">{project.stack.map((item) => <span key={item}>{item}</span>)}</div><ProjectLinks project={project} /><a href="#contact" className="project-inquire">Ask me about this project <ArrowUpRight size={14} /></a></div>
  </Reveal>
}

function Projects() {
  return <section id="projects" className="section projects-section"><div className="projects-heading"><SectionHeading index="02" label="SELECTED PROJECTS" title="Things made with intention." /><Reveal className="projects-aside"><span>FOUR IDEAS, AT DIFFERENT STAGES.</span><p>Small, considered steps from a question to a product.</p></Reveal></div><div className="project-list">{projects.map((project, index) => <ProjectRow key={project.number} project={project} index={index} />)}</div></section>
}

function Expertise() {
  const [focused, setFocused] = useState(0)
  return <section id="expertise" className="section expertise-section"><SectionHeading index="03" label="WHERE I PUT MY ENERGY" title="Expertise" /><div className="expertise-layout"><div className="expertise-list" onPointerLeave={() => setFocused(0)}>{expertise.map((item, index) => <button className={focused === index ? 'expertise-item focused' : 'expertise-item'} type="button" onMouseEnter={() => setFocused(index)} onFocus={() => setFocused(index)} onClick={() => setFocused(index)} key={item.index}><span className="mono">{item.index}</span><span>{item.title}</span><ArrowUpRight size={17} /></button>)}</div><motion.div className="expertise-detail" key={focused} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: motionTokens.duration.panel, ease: motionTokens.ease }}><span className="mono">A WAY OF WORKING · 0{focused + 1}</span><p>{expertise[focused].detail}</p><div className="expertise-orbit"><span>{String(focused + 1).padStart(2, '0')}</span><i /><i /><i /></div></motion.div></div><div className="skill-rail"><span className="mono">IN THE TOOLBOX</span><div>{skills.map((skill) => <span key={skill}>{skill}</span>)}</div></div></section>
}

function Journey() {
  return <section id="experience" className="section journey-section"><div className="section-grid"><SectionHeading index="04" label="WHAT I’M UP TO" title="Experience." /><Reveal className="journey-list">{experience.map((item, index) => <article className="journey-item" key={item.title}><span className="journey-marker"><i /></span><span className="journey-date mono">{item.date}</span><div><h3>{item.title}</h3><span className="journey-org">{item.organization}</span><p>{item.note}</p></div><span className="journey-number mono">0{index + 1}</span></article>)}</Reveal></div><div id="education" className="education-note"><span className="mono">05 — EDUCATION · CURRENT CHAPTER</span><div><h3>B.Sc. Software Engineering</h3><p>University of Engineering & Technology, Peshawar</p></div><ArrowUpRight size={18} /></div></section>
}

function Nexora() {
  const [active, setActive] = useState(0)
  return <section id="nexora" className="section nexora-section"><div className="nexora-top"><span className="section-index mono">06 <span>—</span> BUILDING SOMETHING TOGETHER</span><span className="nexora-symbol">N<span>.</span></span></div><div className="nexora-heading"><h2>Nexora<br /><em>Agency</em></h2><div><span className="eyebrow">A SMALL STUDIO FOR BIG NEXT STEPS.</span><p>We help people turn ideas into clear, considered digital experiences — from the first sketch to the last useful detail.</p><a href="#contact" className="text-link">Let’s make something useful <ArrowUpRight size={15} /></a></div></div><div className="service-layout"><div className="service-list">{services.map((service, index) => <button key={service} type="button" onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} onClick={() => setActive(index)} className={active === index ? 'service-item selected' : 'service-item'}><span className="mono">0{index + 1}</span><span>{service}</span><ArrowUpRight size={15} /></button>)}</div><motion.div className="service-preview" key={active} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: motionTokens.duration.panel, ease: motionTokens.ease }}><span className="mono">NEXORA / SERVICE {String(active + 1).padStart(2, '0')}</span><div className="service-glyph"><i /><i /><i /><i /></div><b>{services[active]}</b><p>Good work begins with listening.<br />Then we make the next step feel simple.</p><span className="service-caption">IDEA IN → USEFUL OUT</span></motion.div></div></section>
}

function PlaceholderSection({ id, index, label, title, text }: { id: string; index: string; label: string; title: string; text: string }) {
  return <section id={id} className="section placeholder-section"><div className="placeholder-heading"><SectionHeading index={index} label={label} title={title} /><Reveal className="placeholder-card"><span className="placeholder-mark" aria-hidden="true">—</span><p>{text}</p><span className="mono">CLEARLY MARKED · READY TO REPLACE</span></Reveal></div></section>
}

function Contact() {
  const [copied, setCopied] = useState(false)
  const copyEmail = async () => {
    if (!contactDetails.email) return
    await navigator.clipboard.writeText(contactDetails.email)
    setCopied(true)
    window.setTimeout(() => setCopied(false), motionTokens.timeout.copiedMs)
  }
  return <section id="contact" className="contact-section"><div className="contact-topline"><span className="section-index mono">09 <span>—</span> THE NEXT GOOD THING</span><span className="mono">PAKISTAN · AVAILABLE WORLDWIDE</span></div><div className="contact-content"><div className="contact-copy"><span className="eyebrow"><i className="status-dot" /> HAVE A GOOD QUESTION?</span><h2>Let’s make<br /><em>it useful.</em></h2><p>Have a product idea, a curious problem or a studio project in mind? I’d love to hear the short version.</p></div><div className="contact-actions"><MagneticLink href={`mailto:${contactDetails.email}?subject=Let%E2%80%99s%20build%20something%20useful`} className="contact-mail">Start an email <ArrowUpRight size={19} /></MagneticLink><p className="contact-hint">{contactDetails.email || placeholders.contact}</p>{contactDetails.email && <button type="button" className="copy-email" onClick={copyEmail} aria-live="polite" data-cursor="Copy">{copied ? 'Copied!' : 'Copy email'} <Copy size={13} /></button>}<div className="social-soon"><span className="mono">ELSEWHERE</span><span>Social links coming soon</span></div></div></div><div className="contact-footer"><a href="#home" className="wordmark footer-mark">AW<span>.</span></a><span>MADE WITH CURIOSITY, IN PAKISTAN.</span><a href="#home">BACK TO THE TOP <ArrowUpRight size={13} /></a><span>© 2026 ASIM WAQAR</span></div></section>
}

function Marquee() {
  return <div className="marquee" aria-label="Software engineer, founder, digital product builder"><div>{Array.from({ length: 4 }, (_, i) => <span key={i}>SOFTWARE ENGINEER <i>✳</i> FOUNDER <i>✳</i> DIGITAL PRODUCT BUILDER <i>✳</i> <b>CURIOUS BY DEFAULT</b> <i>✳</i></span>)}</div></div>
}

export default function App() {
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 760], [0, 64])
  return <div className="site-shell">
    <ScrollProgress /><CustomCursor /><Header />
    <main>
      <Hero />
      <motion.div style={{ y }} className="hero-shadow" aria-hidden="true" />
      <div className="page-content"><About /><Marquee /><Projects /><Expertise /><Journey /><Nexora />
        <PlaceholderSection id="achievements" index="07" label="MILESTONES, WHEN VERIFIED" title="Achievements" text={placeholders.achievements} />
        <PlaceholderSection id="testimonials" index="08" label="WORDS FROM OTHER PEOPLE" title="Kind words." text={placeholders.testimonials} />
      </div>
      <Contact />
    </main>
  </div>
}
