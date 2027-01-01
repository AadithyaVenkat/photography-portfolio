import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Menu, Pause, Play, X } from 'lucide-react'
import { WallDisplay } from './WallDisplay'
import {
  aboutPortrait,
  categoryLabels,
  imageSource,
  imageSrcSet,
  journalStories,
  localImageSrcSet,
  photos,
  type Category,
  type JournalStory,
  type Photo,
} from './photos'

function InstagramIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

type PageView = 'home' | 'gallery' | 'stories' | 'wall-display'

interface LightboxState {
  sequence: Photo[]
  photoId: string
  seriesTitle: string
}

const INSTAGRAM_URL = 'https://www.instagram.com/aadithyaphotography/'
const pad = (value: number) => String(value).padStart(2, '0')

function getStoryPhotos(story: JournalStory): Photo[] {
  return story.photoIds
    .map(id => photos.find(photo => photo.id === id))
    .filter((photo): photo is Photo => Boolean(photo))
}

export function PortfolioApp() {
  const [page, setPage] = useState<PageView>(() => {
    if (typeof window === 'undefined') return 'home'
    const param = new URLSearchParams(window.location.search).get('page')
    if (param === 'gallery' || param === 'stills') return 'gallery'
    if (param === 'stories' || param === 'wall-display') return param
    return 'home'
  })
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [category, setCategory] = useState<Category | 'all'>('all')
  const [lightbox, setLightbox] = useState<LightboxState | null>(null)
  const [heroIndex, setHeroIndex] = useState(0)
  const [heroPaused, setHeroPaused] = useState(false)
  const [stripPaused, setStripPaused] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  const headerRef = useRef<HTMLElement>(null)
  const menuToggleRef = useRef<HTMLButtonElement>(null)
  const openerRef = useRef<HTMLButtonElement | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)
  const stripViewportRef = useRef<HTMLDivElement | null>(null)
  const stripTouchPausedRef = useRef(false)
  const stripResumeTimerRef = useRef<number | null>(null)
  const heroTouchRef = useRef<{ x: number; y: number } | null>(null)
  const lightboxTouchRef = useRef<{ x: number; y: number } | null>(null)

  const SLIDE_DURATION_MS = 4000

  const heroSlides = useMemo(
    () =>
      [
        'DSC00348',
        'DSC07252',
        'DSC05237',
        'FireFall_Yosemite',
        'DSC03956',
        'DSC09829',
        'Penny_Backer_Texas',
        'DSC05891',
        'IMG_0004',
        'DSC00651',
        'DSC06159',
        'DSC06434',
        'DSC02871',
        'DSC01003',
      ]
        .map(id => photos.find(photo => photo.id === id))
        .filter((photo): photo is Photo => Boolean(photo)),
    [],
  )

  const stripPhotos = useMemo(
    () =>
      [
        'DSC00348',
        'DSC09784',
        'DSC09507',
        'IMG_2755',
        'DSC05836',
        'DSC01739',
        'IMG_2643',
        'DSC09971',
        'IMG_3465',
        'DSC09888-2',
        'DSC00234',
        'IMG_6103',
        'IMG_0480',
        'DSC05337',
        'DSC00835',
        'DSC01999',
        'IMG_2993-2',
        'DSC05786',
        'DSC06055',
      ]
        .map(id => photos.find(photo => photo.id === id))
        .filter((photo): photo is Photo => Boolean(photo)),
    [],
  )

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setPrefersReducedMotion(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (page !== 'home' || lightbox || heroPaused || prefersReducedMotion) {
      return
    }
    const timer = window.setInterval(() => {
      setHeroIndex(prev => (prev + 1) % heroSlides.length)
    }, SLIDE_DURATION_MS)
    return () => window.clearInterval(timer)
  }, [page, lightbox, heroPaused, prefersReducedMotion, heroSlides.length, heroIndex])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return

    const mobileNav = window.matchMedia(
      '(pointer: coarse) and (max-width: 600px), (pointer: coarse) and (max-width: 960px) and (max-height: 500px)',
    )
    const onBreakpointChange = () => {
      if (!mobileNav.matches) setMenuOpen(false)
    }
    const onOutsidePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    mobileNav.addEventListener('change', onBreakpointChange)
    document.addEventListener('pointerdown', onOutsidePointerDown)
    return () => {
      mobileNav.removeEventListener('change', onBreakpointChange)
      document.removeEventListener('pointerdown', onOutsidePointerDown)
    }
  }, [menuOpen])

  useEffect(() => {
    const { hash } = window.location
    if (hash !== '#about-me' && hash !== '#gear') return

    const section = document.getElementById(hash.slice(1))
    section?.focus({ preventScroll: true })
    section?.scrollIntoView({ behavior: 'instant' })
  }, [])

  // Deter casual image downloads (right-click, drag-to-desktop, long-press save)
  useEffect(() => {
    const onContextMenu = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      if (
        target?.closest(
          'img, .hero-banner, .about-poster, .filmstrip-img-btn, .still-image-btn, .story-banner, .home-panoramic-banner, .lightbox-image-wrap',
        )
      ) {
        event.preventDefault()
      }
    }
    const onDragStart = (event: DragEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.tagName === 'IMG' || target?.closest('picture, figure, .lightbox-image-wrap')) {
        event.preventDefault()
      }
    }
    document.addEventListener('contextmenu', onContextMenu)
    document.addEventListener('dragstart', onDragStart)
    return () => {
      document.removeEventListener('contextmenu', onContextMenu)
      document.removeEventListener('dragstart', onDragStart)
    }
  }, [])

  // Continuous, mobile-safe film strip auto-scroll (avoids iOS WebKit max-layer-width freeze)
  useEffect(() => {
    if (page !== 'home' || lightbox || stripPaused || prefersReducedMotion) {
      return
    }
    const viewport = stripViewportRef.current
    if (!viewport) return

    let frameId = 0
    let lastTime = performance.now()
    let subPixel = 0
    const pxPerSecond = 48

    const tick = (now: number) => {
      const dt = Math.min(now - lastTime, 64)
      lastTime = now

      if (!stripTouchPausedRef.current) {
        const halfWidth = viewport.scrollWidth / 2
        if (halfWidth > 0) {
          subPixel += (pxPerSecond * dt) / 1000
          if (subPixel >= 1) {
            const step = Math.floor(subPixel)
            subPixel -= step
            viewport.scrollLeft += step
            if (viewport.scrollLeft >= halfWidth) {
              viewport.scrollLeft -= halfWidth
            }
          }
        }
      }

      frameId = window.requestAnimationFrame(tick)
    }

    frameId = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(frameId)
      if (stripResumeTimerRef.current !== null) {
        window.clearTimeout(stripResumeTimerRef.current)
        stripResumeTimerRef.current = null
      }
    }
  }, [page, lightbox, stripPaused, prefersReducedMotion])

  function navigateTo(nextPage: PageView) {
    setMenuOpen(false)
    setPage(nextPage)
    const url = new URL(window.location.href)
    if (nextPage === 'home') {
      url.searchParams.delete('page')
    } else {
      url.searchParams.set('page', nextPage)
    }
    url.hash = ''
    window.history.replaceState({}, '', url)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }

  const visiblePhotos = useMemo(() => {
    return category === 'all' ? photos : photos.filter(photo => photo.category === category)
  }, [category])

  const heroPhoto = heroSlides[heroIndex] ?? photos[0]!
  const bannerPhoto = photos.find(p => p.id === 'DSC05881') ?? photos[1]!
  const solidNav = page !== 'home' || scrolled

  function openLightbox(
    sequence: Photo[],
    photoId: string,
    seriesTitle: string,
    trigger: HTMLButtonElement | null,
  ) {
    openerRef.current = trigger
    setLightbox({ sequence, photoId, seriesTitle })
    document.body.classList.add('lightbox-open')
  }

  function closeLightbox() {
    setLightbox(null)
    document.body.classList.remove('lightbox-open')
    requestAnimationFrame(() => {
      openerRef.current?.focus({ preventScroll: true })
    })
  }

  useEffect(() => {
    if (!lightbox) return
    closeBtnRef.current?.focus({ preventScroll: true })

    function onKeyDown(event: KeyboardEvent) {
      if (!lightbox) return
      if (event.key === 'Escape') {
        event.preventDefault()
        closeLightbox()
      } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault()
        const delta = event.key === 'ArrowRight' ? 1 : -1
        const idx = lightbox.sequence.findIndex(p => p.id === lightbox.photoId)
        const next =
          lightbox.sequence[(idx + delta + lightbox.sequence.length) % lightbox.sequence.length]
        if (next) setLightbox(prev => (prev ? { ...prev, photoId: next.id } : null))
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightbox])

  const activePhoto = useMemo(() => {
    if (!lightbox) return null
    return lightbox.sequence.find(p => p.id === lightbox.photoId) ?? lightbox.sequence[0] ?? null
  }, [lightbox])

  const activeIndex = useMemo(() => {
    if (!lightbox || !activePhoto) return 0
    return Math.max(
      0,
      lightbox.sequence.findIndex(p => p.id === activePhoto.id),
    )
  }, [lightbox, activePhoto])

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      {/* Minimalist Top Navigation (Scott Kranz header layout + Instagram) */}
      <header
        className={`site-nav ${solidNav ? 'is-scrolled' : ''}`}
        ref={headerRef}
        onBlur={event => {
          if (menuOpen && !event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
        }}
        onKeyDown={event => {
          if (!menuOpen || event.key !== 'Escape') return
          event.preventDefault()
          menuToggleRef.current?.focus({ preventScroll: true })
          setMenuOpen(false)
        }}
      >
        <button
          type="button"
          className="brand-wordmark"
          onClick={() => navigateTo('home')}
          aria-label="Aadithya Venkatanarayanan Photography home"
        >
          <img
            className="brand-logo"
            src={`${import.meta.env.BASE_URL}aadithya-logo.png`}
            alt=""
            width={600}
            height={472}
          />
        </button>

        <button
          type="button"
          className="nav-toggle"
          ref={menuToggleRef}
          aria-label="Menu"
          aria-controls="primary-navigation"
          aria-expanded={menuOpen}
          onClick={event => {
            event.currentTarget.focus({ preventScroll: true })
            setMenuOpen(open => !open)
          }}
        >
          {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>

        <nav
          id="primary-navigation"
          className="nav-links"
          aria-label="Primary navigation"
          onClick={event => {
            if (menuOpen && event.target instanceof Element && event.target.closest('a, button')) {
              menuToggleRef.current?.focus({ preventScroll: true })
              setMenuOpen(false)
            }
          }}
        >
          <button
            type="button"
            className="nav-btn"
            aria-current={page === 'home' ? 'page' : undefined}
            onClick={() => navigateTo('home')}
          >
            Home
          </button>
          <button
            type="button"
            className="nav-btn"
            aria-current={page === 'gallery' ? 'page' : undefined}
            onClick={() => navigateTo('gallery')}
          >
            Gallery
          </button>
          <button
            type="button"
            className="nav-btn"
            aria-current={page === 'stories' ? 'page' : undefined}
            onClick={() => navigateTo('stories')}
          >
            Stories
          </button>
          <a href={page === 'home' ? '#about-me' : './#about-me'}>About Me</a>
          <a href={page === 'home' ? '#gear' : './#gear'}>Gear</a>
          <button
            type="button"
            className="nav-btn"
            aria-current={page === 'wall-display' ? 'page' : undefined}
            onClick={() => navigateTo('wall-display')}
          >
            Wall Display
          </button>
          <a href="mailto:aadithyavenkat@gmail.com">Contact</a>
          <a
            className="nav-social-link"
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram @aadithyaphotography"
            title="Instagram (@aadithyaphotography)"
          >
            <InstagramIcon size={17} />
            <span className="nav-social-label">Instagram</span>
          </a>
        </nav>
      </header>

      <main id="main-content">
        {/* ==================================================================
            LANDING PAGE (Modeled on scott-kranz.com homepage rhythm)
            Hero Banner -> Centered Bio -> Full-Bleed Showcase Banner -> Footer
            ================================================================== */}
        {page === 'home' && (
          <>
            <section
              className="hero-banner"
              id="home"
              aria-roledescription="carousel"
              aria-label="Featured photography showcase"
              onTouchStart={e => {
                const t = e.touches[0]
                if (t) heroTouchRef.current = { x: t.clientX, y: t.clientY }
              }}
              onTouchEnd={e => {
                const start = heroTouchRef.current
                heroTouchRef.current = null
                const t = e.changedTouches[0]
                if (!start || !t) return
                const dx = t.clientX - start.x
                const dy = t.clientY - start.y
                if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                  setHeroIndex(prev =>
                    dx < 0
                      ? (prev + 1) % heroSlides.length
                      : (prev - 1 + heroSlides.length) % heroSlides.length,
                  )
                }
              }}
            >
              <AnimatePresence initial={false} mode="sync">
                <motion.img
                  key={heroPhoto.id}
                  className="hero-bg-image"
                  src={imageSource(heroPhoto)}
                  srcSet={imageSrcSet(heroPhoto)}
                  sizes="100vw"
                  alt={heroPhoto.alt}
                  width={heroPhoto.width}
                  height={heroPhoto.height}
                  decoding="async"
                  fetchPriority={heroIndex === 0 ? 'high' : 'auto'}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: '4%', scale: 1.05 }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 1, x: '0%', scale: 1 }
                  }
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: '-3%' }
                  }
                  transition={{ duration: prefersReducedMotion ? 0.3 : 0.9, ease: [0.2, 0, 0, 1] }}
                />
              </AnimatePresence>
              <div className="hero-scrim" aria-hidden="true" />

              <button
                type="button"
                className="hero-arrow hero-arrow-prev"
                aria-label="Previous slide"
                onClick={() =>
                  setHeroIndex(prev => (prev - 1 + heroSlides.length) % heroSlides.length)
                }
              >
                <ArrowLeft size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="hero-arrow hero-arrow-next"
                aria-label="Next slide"
                onClick={() => setHeroIndex(prev => (prev + 1) % heroSlides.length)}
              >
                <ArrowRight size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>

              <div className="hero-content">
                <AnimatePresence initial={false} mode="wait">
                  <motion.div
                    key={heroPhoto.id}
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                    animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                  >
                    <p className="hero-slide-kicker">
                      {pad(heroIndex + 1)} / {pad(heroSlides.length)} ·{' '}
                      {categoryLabels[heroPhoto.category]}
                    </p>
                    <h1 className="hero-title" id="hero-heading">
                      {heroPhoto.title}
                    </h1>
                    <p className="hero-subtitle">{heroPhoto.story}</p>
                  </motion.div>
                </AnimatePresence>

                <div className="hero-actions">
                  <button
                    type="button"
                    className="ghost-cta"
                    onClick={() => navigateTo('gallery')}
                  >
                    View Gallery
                  </button>
                  <button
                    type="button"
                    className="ghost-cta"
                    onClick={e =>
                      openLightbox(heroSlides, heroPhoto.id, 'Featured Showcase', e.currentTarget)
                    }
                  >
                    View Fullsize
                  </button>
                </div>
              </div>

              <div className="hero-credit-bar">
                <div className="hero-carousel-controls">
                  <button
                    type="button"
                    className="hero-pause-btn"
                    aria-label={heroPaused ? 'Play slideshow' : 'Pause slideshow'}
                    aria-pressed={heroPaused}
                    onClick={() => setHeroPaused(prev => !prev)}
                  >
                    {heroPaused ? (
                      <Play size={13} strokeWidth={2} aria-hidden="true" />
                    ) : (
                      <Pause size={13} strokeWidth={2} aria-hidden="true" />
                    )}
                    <span>{heroPaused ? 'Play' : 'Pause'}</span>
                  </button>

                  <div className="hero-dots" role="group" aria-label="Choose featured slide">
                    {heroSlides.map((slide, idx) => {
                      const isActive = idx === heroIndex
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          className="hero-dot"
                          aria-label={`Slide ${idx + 1}: ${slide.title}`}
                          aria-pressed={isActive}
                          onClick={() => setHeroIndex(idx)}
                        >
                          <span className="hero-dot-track" aria-hidden="true">
                            {isActive && (
                              <motion.span
                                key={`${slide.id}-${heroPaused ? 'paused' : 'run'}`}
                                className="hero-dot-fill"
                                initial={{ scaleX: 0 }}
                                animate={{
                                  scaleX: heroPaused || prefersReducedMotion ? 1 : 1,
                                }}
                                transition={{
                                  duration:
                                    heroPaused || prefersReducedMotion
                                      ? 0
                                      : SLIDE_DURATION_MS / 1000,
                                  ease: 'linear',
                                }}
                              />
                            )}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <span className="hero-location-label">{heroPhoto.location}</span>
              </div>
            </section>

            {/* Full-Bleed Poster-Style About Me Section */}
            <section
              className="about-poster"
              id="about-me"
              aria-labelledby="bio-heading"
              tabIndex={-1}
            >
              <img
                className="about-poster-bg"
                src={`${import.meta.env.BASE_URL}${aboutPortrait.image}`}
                srcSet={localImageSrcSet(aboutPortrait.image, aboutPortrait.width)}
                sizes="(max-width: 860px) 100vw, 1360px"
                alt={aboutPortrait.alt}
                width={aboutPortrait.width}
                height={aboutPortrait.height}
                draggable={false}
                decoding="async"
                loading="lazy"
              />
              <div className="about-poster-scrim" aria-hidden="true" />

              <div className="about-poster-inner">
                <div className="about-poster-copy">
                  <p className="about-poster-kicker">About Me · Behind The Lens</p>
                  <h2 className="about-poster-title" id="bio-heading">
                    <span className="about-first-name">Aadithya</span>
                    <span className="about-last-name">Venkatanarayanan</span>
                  </h2>
                  <div className="about-poster-bio">
                    <p>
                      I’m Aadithya, a PNW-based engineer and photographer.
                    </p>
                    <p>
                      Photography gives me a reason to slow down and follow the light. I’m drawn to
                      mountain landscapes in particular: first light on the Rockies, fall color in
                      the Cascades, glacial valleys in Alaska, and weather moving across volcanic
                      peaks. I also love the quieter details—water, forests, reflections, and the
                      changing colors of a trail through the seasons.
                    </p>
                    <p>
                      This collection follows those moments from the Canadian Rockies and Hawaiʻi
                      to desert parks and city streets. Whether I’m waiting for sunrise in the
                      mountains or walking a waterfront at blue hour, I hope each photograph
                      brings back a little of what it felt like to be there.
                    </p>
                  </div>
                  <div className="about-poster-actions">
                    <button
                      type="button"
                      className="ghost-cta"
                      onClick={() => navigateTo('gallery')}
                    >
                      Explore Gallery
                    </button>
                    <a
                      className="ghost-cta"
                      href={INSTAGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <InstagramIcon size={15} />
                      <span>@aadithyaphotography</span>
                    </a>
                  </div>
                </div>
              </div>

              <span className="about-poster-location">{aboutPortrait.location}</span>
            </section>

            <section className="gear-section" id="gear" aria-labelledby="gear-heading" tabIndex={-1}>
              <div className="gear-header">
                <p className="section-kicker">The field kit</p>
                <h2 className="section-title" id="gear-heading">
                  Camera &amp; lenses
                </h2>
                <p>
                  A compact full-frame setup for wide landscapes, everyday walks, and distant
                  mountain details.
                </p>
              </div>
              <div className="gear-grid">
                <article className="gear-card">
                  <p className="gear-type">Camera · Silver</p>
                  <h3>Sony Alpha 7C</h3>
                  <p>24.2 MP full-frame mirrorless camera · ILCE-7C</p>
                  <a
                    href="https://electronics.sony.com/imaging/interchangeable-lens-cameras/all-interchangeable-lens-cameras/p/ilce7c-s"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Sony product details
                  </a>
                </article>
                <article className="gear-card">
                  <p className="gear-type">Standard zoom</p>
                  <h3>Tamron 28–75mm F/2.8 Di III</h3>
                  <p>Full-frame standard zoom · constant F/2.8 aperture</p>
                  <a
                    href="https://www.tamron.com/global/consumer/lenses/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Tamron lens lineup
                  </a>
                </article>
                <article className="gear-card">
                  <p className="gear-type">Telephoto zoom</p>
                  <h3>Tamron 70–300mm F/4.5–6.3 Di III RXD</h3>
                  <p>Full-frame telephoto zoom · Model A047</p>
                  <a
                    href="https://www.tamron.com/global/consumer/lenses/a047/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Tamron product details
                  </a>
                </article>
                <article className="gear-card">
                  <p className="gear-type">Wide-angle prime</p>
                  <h3>Tamron 20mm F/2.8 Di III OSD M1:2</h3>
                  <p>Full-frame wide-angle prime · Model F050</p>
                  <a
                    href="https://www.tamron.com/global/consumer/lenses/f050/spec.html"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Tamron specifications
                  </a>
                </article>
              </div>
            </section>

            {/* Moving Horizontal Film Strip on Home */}
            <section
              className="filmstrip-section"
              aria-labelledby="home-gallery-heading"
            >
              <div className="filmstrip-header">
                <div>
                  <p className="section-kicker">Selected Work</p>
                  <h2 className="section-title" id="home-gallery-heading">
                    Gallery
                  </h2>
                </div>
                <div className="filmstrip-actions">
                  <button
                    type="button"
                    className="filmstrip-pause-btn"
                    aria-label={stripPaused ? 'Play film strip' : 'Pause film strip'}
                    aria-pressed={stripPaused}
                    onClick={() => setStripPaused(prev => !prev)}
                  >
                    {stripPaused ? (
                      <Play size={13} strokeWidth={2} aria-hidden="true" />
                    ) : (
                      <Pause size={13} strokeWidth={2} aria-hidden="true" />
                    )}
                    <span>{stripPaused ? 'Play Strip' : 'Pause Strip'}</span>
                  </button>
                  <button
                    type="button"
                    className="ghost-cta dark"
                    onClick={() => navigateTo('gallery')}
                  >
                    View All ({pad(photos.length)})
                  </button>
                </div>
              </div>

              <div className="filmstrip-shell">
                <div className="filmstrip-sprockets" aria-hidden="true" />
                <div
                  ref={stripViewportRef}
                  className="filmstrip-viewport"
                  onTouchStart={() => {
                    stripTouchPausedRef.current = true
                    if (stripResumeTimerRef.current !== null) {
                      window.clearTimeout(stripResumeTimerRef.current)
                    }
                  }}
                  onTouchEnd={() => {
                    stripResumeTimerRef.current = window.setTimeout(() => {
                      stripTouchPausedRef.current = false
                    }, 1800)
                  }}
                >
                  <div className="filmstrip-track">
                    {[0, 1].map(copy => (
                      <div
                        key={copy}
                        className="filmstrip-group"
                        aria-hidden={copy === 1 ? 'true' : undefined}
                      >
                        {stripPhotos.map((photo, idx) => (
                          <figure key={`${copy}-${photo.id}`} className="filmstrip-frame">
                            <div className="filmstrip-frame-code">
                              <span>{pad(idx + 1)}A</span>
                              <span>{categoryLabels[photo.category]}</span>
                            </div>
                            <button
                              type="button"
                              className="filmstrip-img-btn"
                              tabIndex={copy === 1 ? -1 : 0}
                              aria-label={`View fullsize ${photo.title}`}
                              aria-haspopup="dialog"
                              onClick={e =>
                                openLightbox(stripPhotos, photo.id, 'Selected Work', e.currentTarget)
                              }
                            >
                              <img
                                src={imageSource(photo)}
                                srcSet={imageSrcSet(photo)}
                                sizes="(max-width: 600px) 268px, 360px"
                                alt={photo.alt}
                                width={photo.width}
                                height={photo.height}
                                draggable={false}
                                decoding="async"
                                style={
                                  photo.objectPosition
                                    ? { objectPosition: photo.objectPosition }
                                    : undefined
                                }
                                loading="lazy"
                              />
                              <span className="still-hover-label" aria-hidden="true">
                                <span className="still-hover-title">{photo.title}</span>
                                <span className="still-hover-sub">View Fullsize</span>
                              </span>
                            </button>
                            <figcaption className="filmstrip-caption">
                              <span>{photo.title}</span>
                              <span className="filmstrip-location">{photo.location}</span>
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="filmstrip-sprockets" aria-hidden="true" />
              </div>
            </section>

            {/* Full-Bleed Panoramic Photography Banner above Footer */}
            <section className="home-panoramic-banner" aria-label="Featured landscape banner">
              <img
                className="story-banner-img"
                src={imageSource(bannerPhoto)}
                srcSet={imageSrcSet(bannerPhoto)}
                sizes="100vw"
                alt={bannerPhoto.alt}
                width={bannerPhoto.width}
                height={bannerPhoto.height}
                decoding="async"
                loading="lazy"
              />
              <div className="panoramic-scrim" aria-hidden="true" />
              <div className="panoramic-content">
                <p className="story-banner-kicker">Visual Essays · 05 Curated Series</p>
                <h2 className="story-banner-title">Fire, Sky &amp; Sea</h2>
                <button
                  type="button"
                  className="ghost-cta"
                  onClick={() => navigateTo('stories')}
                >
                  Explore Stories
                </button>
              </div>
              <span className="panoramic-credit">{bannerPhoto.location}</span>
            </section>
          </>
        )}

        {/* ==================================================================
            GALLERY PAGE
            ================================================================== */}
        {page === 'gallery' && (
          <section className="stills-section page-offset" id="gallery" aria-labelledby="gallery-heading">
            <div className="section-header-center">
              <p className="section-kicker">Portfolio</p>
              <h1 className="section-title" id="gallery-heading">
                Gallery
              </h1>
            </div>

            <div className="stills-filter-row" role="group" aria-label="Filter gallery by category">
              {(
                [
                  ['all', `All (${pad(photos.length)})`],
                  ['alpine', categoryLabels.alpine],
                  ['pnw', categoryLabels.pnw],
                  ['west-parks', categoryLabels['west-parks']],
                  ['hawaii', categoryLabels.hawaii],
                  ['eastern-canada', categoryLabels['eastern-canada']],
                ] as const
              ).map(([catKey, label]) => (
                <button
                  key={catKey}
                  type="button"
                  className="filter-tab"
                  data-filter={catKey}
                  aria-pressed={category === catKey}
                  onClick={() => setCategory(catKey)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="stills-grid">
              {visiblePhotos.map((photo, index) => (
                <figure key={photo.id} className="still-tile">
                  <button
                    type="button"
                    className="still-image-btn"
                    aria-label={`View fullsize ${photo.title}`}
                    aria-haspopup="dialog"
                    onClick={e =>
                      openLightbox(
                        visiblePhotos,
                        photo.id,
                        category === 'all' ? 'All Photographs' : categoryLabels[category],
                        e.currentTarget,
                      )
                    }
                  >
                    <img
                      src={imageSource(photo)}
                      srcSet={imageSrcSet(photo)}
                      sizes="(max-width: 600px) 100vw, (max-width: 860px) 50vw, 33vw"
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      decoding="async"
                      loading={index < 3 ? 'eager' : 'lazy'}
                    />
                    <span className="still-hover-label" aria-hidden="true">
                      <span className="still-hover-title">{photo.title}</span>
                      <span className="still-hover-sub">View Fullsize</span>
                    </span>
                  </button>
                  <figcaption className="still-caption">
                    <span className="still-caption-title">{photo.title}</span>
                    <span className="still-caption-credit">{photo.location}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* ==================================================================
            STORIES PAGE (Full-Bleed Visual Essays)
            ================================================================== */}
        {page === 'stories' && (
          <section
            className="stories-section page-offset"
            id="stories"
            aria-labelledby="stories-heading"
          >
            <div className="stories-intro">
              <p className="section-kicker">Visual Essays</p>
              <h1 className="section-title" id="stories-heading">
                Featured Stories
              </h1>
              <p>
                Photographic essays about places, changing light, and the details that make a
                moment worth remembering.
              </p>
            </div>

            <div className="story-banner-list">
              {journalStories.map((story, idx) => {
                const seq = getStoryPhotos(story)
                const lead = seq[0] ?? photos[0]!
                return (
                  <article key={story.id} className="story-essay">
                    <div className="story-banner">
                      <img
                        className="story-banner-img"
                        src={imageSource(lead)}
                        srcSet={imageSrcSet(lead)}
                        sizes="100vw"
                        alt={lead.alt}
                        width={lead.width}
                        height={lead.height}
                        decoding="async"
                        loading="lazy"
                      />
                      <div className="story-banner-scrim" aria-hidden="true" />
                      <div className="story-banner-content">
                        <p className="story-banner-kicker">
                          Series {pad(idx + 1)} · {categoryLabels[story.category]} ·{' '}
                          {pad(seq.length)} Frames
                        </p>
                        <h2 className="story-banner-title">{story.title}</h2>
                        <p className="story-banner-subtitle">{story.subtitle}</p>
                        <p className="story-banner-excerpt">{story.introduction}</p>
                        <button
                          type="button"
                          className="ghost-cta"
                          onClick={e => openLightbox(seq, lead.id, story.title, e.currentTarget)}
                        >
                          View Series
                        </button>
                      </div>
                    </div>
                    <div className="story-essay-copy">
                      <p className="story-essay-passage">{story.passage}</p>
                      <p className="story-essay-closing">{story.closing}</p>
                      <p className="story-essay-note">{story.curatorialNote}</p>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )}
        {page === 'wall-display' && <WallDisplay />}
      </main>

      <footer className="site-footer">
        <div className="footer-row">
          <span>© Aadithya Venkatanarayanan Photography {new Date().getFullYear()}</span>
          <span className="footer-sep">|</span>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
            Instagram (@aadithyaphotography)
          </a>
          <span className="footer-sep">|</span>
          <a href="mailto:aadithyavenkat@gmail.com">Contact</a>
        </div>
      </footer>

      {/* Minimal Full-Screen Lightbox */}
      <AnimatePresence initial={false}>
        {lightbox && activePhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            aria-describedby="lightbox-story"
            className="lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <div className="lightbox-top">
              <span id="viewer-position">
                {pad(activeIndex + 1)} / {pad(lightbox.sequence.length)} · {lightbox.seriesTitle}
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                className="lightbox-icon-btn"
                id="viewer-close"
                aria-label="Close photo"
                title="Close (Escape)"
                onClick={closeLightbox}
              >
                <X size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <div
              className="lightbox-stage"
              onTouchStart={e => {
                const t = e.touches[0]
                if (t) lightboxTouchRef.current = { x: t.clientX, y: t.clientY }
              }}
              onTouchEnd={e => {
                const start = lightboxTouchRef.current
                lightboxTouchRef.current = null
                const t = e.changedTouches[0]
                if (!start || !t) return
                const dx = t.clientX - start.x
                const dy = t.clientY - start.y
                if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                  const nextIdx =
                    dx < 0
                      ? (activeIndex + 1) % lightbox.sequence.length
                      : (activeIndex - 1 + lightbox.sequence.length) % lightbox.sequence.length
                  const nextPhoto = lightbox.sequence[nextIdx]
                  if (nextPhoto) setLightbox(prev => (prev ? { ...prev, photoId: nextPhoto.id } : null))
                } else if (dy > 72 && dy > Math.abs(dx) * 1.5) {
                  closeLightbox()
                }
              }}
            >
              <button
                type="button"
                className="lightbox-icon-btn lightbox-nav-prev"
                id="viewer-previous"
                aria-label="Previous photo"
                onClick={() => {
                  const prevIdx =
                    (activeIndex - 1 + lightbox.sequence.length) % lightbox.sequence.length
                  const prevPhoto = lightbox.sequence[prevIdx]
                  if (prevPhoto) setLightbox(prev => (prev ? { ...prev, photoId: prevPhoto.id } : null))
                }}
              >
                <ArrowLeft size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>

              <div className="lightbox-image-wrap">
                <img
                  id="viewer-image"
                  src={imageSource(activePhoto)}
                  srcSet={imageSrcSet(activePhoto)}
                  sizes="100vw"
                  alt={activePhoto.alt}
                  width={activePhoto.width}
                  height={activePhoto.height}
                  decoding="async"
                  draggable={false}
                />
                <div className="photo-guard" aria-hidden="true" />
              </div>

              <button
                type="button"
                className="lightbox-icon-btn lightbox-nav-next"
                id="viewer-next"
                aria-label="Next photo"
                onClick={() => {
                  const nextIdx = (activeIndex + 1) % lightbox.sequence.length
                  const nextPhoto = lightbox.sequence[nextIdx]
                  if (nextPhoto) setLightbox(prev => (prev ? { ...prev, photoId: nextPhoto.id } : null))
                }}
              >
                <ArrowRight size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <div className="lightbox-caption">
              <div>
                <h2 id="lightbox-title">{activePhoto.title}</h2>
                <p id="lightbox-story">
                  {activePhoto.story} — {activePhoto.fieldNote}
                </p>
              </div>
              <a
                className="lightbox-credit"
                href={activePhoto.source}
                target="_blank"
                rel="noopener noreferrer"
              >
                {activePhoto.sample ? 'Sample Photo by ' : 'Photo by '}
                {activePhoto.author}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
}
