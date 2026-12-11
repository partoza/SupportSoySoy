import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Megaphone, Phone, Saved, Star, Trophy } from 'jiggicons-react';
import defaultSoyPhoto from '../images/soy.jpg';
import defaultNolanPhoto from '../images/nolan.jpg';
import louieQuotePhoto from '../images/louie-quote.jpg';
import nolanQuotePhoto from '../images/nolan-quote.jpg';
import duoFullbodyPhoto from '../images/duo-fullbody.jpg';
import benhardSupportPhoto from '../images/benhard-support.jpg';
import jeoSupportPhoto from '../images/jeo-support.jpg';

const DEFAULT_PHOTOS = {
  soy: louieQuotePhoto,
  nolan: nolanQuotePhoto,
  soyHeadshot: defaultSoyPhoto,
  nolanHeadshot: defaultNolanPhoto,
  duo: duoFullbodyPhoto,
};

const STORAGE_PREFIX = 'supportsoy2_photo_';
const SLIDE_INTERVAL_MS = 5000;

const HERO_SLIDES = [
  {
    id: 'slide-louie',
    tabLabel: 'Louie',
    person: 'soy',
    layout: 'individual',
    eyebrow: 'MR. CAED 2026 · INDIVIDUAL',
    title: 'LOUIE',
    subtitle: 'SOY-SOY',
    caption: 'SABE NANG DI AKO NAG-NANAPKEN EH',
    alt: 'Louie (Soy-Soy) — Mr. CAED 2026',
    defaultImage: louieQuotePhoto,
  },
  {
    id: 'slide-nolan',
    tabLabel: 'Ajman',
    person: 'nolan',
    layout: 'individual',
    eyebrow: 'MR. CAED 2026 · INDIVIDUAL',
    title: 'AJMAN',
    subtitle: 'LEAD TO VICTORY',
    caption: 'COME TO THE DARK ABYSS, AND I WILL LEAD YOU TO VICTORY',
    alt: 'Ajman — Mr. CAED 2026',
    defaultImage: nolanQuotePhoto,
  },
  {
    id: 'slide-duo',
    tabLabel: 'Both',
    person: null,
    layout: 'duo',
    eyebrow: 'MR. CAED 2026 · BOTH IN ONE',
    title: 'SOY-SOY & AJMAN',
    subtitle: 'FULL BODY · TOGETHER',
    caption: 'GO SOY SOY, GO AJMAN — GRAB THE MR. CAED 2026 CROWN',
    alt: 'Louie (Soy-Soy) and Ajman full-body duo portrait — Mr. CAED 2026',
    defaultImage: duoFullbodyPhoto,
  },
];

const MARQUEE_PHRASES = [
  { text: 'GO SOY SOY, GO AJMAN', Icon: Star, tone: 'primary' },
  { text: 'GRAB THE MR. CAED 2026 LOUIE', Icon: Trophy, tone: 'secondary' },
];
const MARQUEE_REPEATS = [0, 1];

const QUOTES = [
  {
    id: 'louie-quote',
    person: 'soy',
    customPhoto: louieQuotePhoto,
    fullBody: true,
    eyebrow: 'MR. CAED 2026 · LOUIE',
    quote: 'SABE NANG DI AKO NAG-NANAPKEN EH',
    author: '-Louie (soy2x), 2026',
    alt: 'Louie (soy2x) — Mr. CAED 2026',
    ariaLabel: 'Quote from Louie (soy2x)',
    nextTargetId: 'nolan-quote',
    nextAriaLabel: "Scroll to Ajman's quote",
  },
  {
    id: 'nolan-quote',
    person: 'nolan',
    customPhoto: nolanQuotePhoto,
    fullBody: true,
    eyebrow: 'MR. CAED 2026 · AJMAN',
    quote: 'COME TO THE DARK ABYSS, AND I WILL LEAD YOU TO VICTORY',
    author: '-Ajman 2026',
    alt: 'Ajman — Mr. CAED 2026',
    ariaLabel: 'Quote from Ajman',
    nextTargetId: 'duo-spotlight',
    nextAriaLabel: 'Scroll to Louie and Ajman full-body duo section',
  },
];

const JUST_IN_ITEMS = [
  {
    id: 'just-in-benhard',
    badge: 'JUST IN!!!',
    headline: 'BENHARD AWANON SHOWS SUPPORT FOR LOUIE ESCORPION IN MR. CAED 2026',
    meta: 'MR. CAED 2026 · SPECIAL SUPPORT',
    image: benhardSupportPhoto,
    alt: 'Benhard Awanon showing support for Louie Escorpion in Mr. CAED 2026',
    nextTargetId: 'just-in-jeo',
    nextAriaLabel: 'Scroll to Jeo Ong support section',
  },
  {
    id: 'just-in-jeo',
    badge: 'JUST IN!!!',
    headline: 'JEO ONG SHOWS SUPPORT FOR AJMAN IN MR CAED 2026',
    meta: 'MR CAED 2026 · SPECIAL SUPPORT',
    image: jeoSupportPhoto,
    alt: 'Jeo Ong showing support for Ajman in Mr CAED 2026',
    nextTargetId: null,
    nextAriaLabel: null,
  },
];

function readLocalCache(person) {
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + person) || '';
  } catch {
    return '';
  }
}

function writeLocalCache(person, value) {
  try {
    if (value) {
      window.localStorage.setItem(STORAGE_PREFIX + person, value);
    } else {
      window.localStorage.removeItem(STORAGE_PREFIX + person);
    }
  } catch {
    // Ignore storage quota / privacy errors
  }
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function HeroSlideCard({ slide, isActive, customSrc, isSaving, onSelectFile }) {
  const inputRef = useRef(null);
  const cameraRef = useRef(null);

  const imageSrc =
    slide.layout === 'duo'
      ? slide.defaultImage
      : customSrc || slide.defaultImage;

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file && slide.person) {
      onSelectFile(slide.person, file);
    }
    event.target.value = '';
  };

  return (
    <div
      className={`hero-slide hero-slide--${slide.layout}${isActive ? ' is-active' : ''}`}
      aria-hidden={!isActive}
    >
      <div className="hero-slide-inner">
        <div className={`hero-slide-media hero-slide-media--${slide.layout}`}>
          <img
            src={imageSrc}
            alt={slide.alt}
            onError={(e) => {
              if (e.currentTarget.src !== slide.defaultImage) {
                e.currentTarget.src = slide.defaultImage;
              }
            }}
          />
          <div className="hero-slide-vignette" aria-hidden="true" />

          {slide.person ? (
            <>
              <button
                type="button"
                className={`slide-upload-btn${isSaving ? ' is-saving' : ''}`}
                aria-label={`Upload custom photo for ${slide.tabLabel}`}
                title={`Update ${slide.tabLabel}'s local photo`}
                onClick={() => inputRef.current?.click()}
                onMouseEnter={() => cameraRef.current?.play?.()}
              >
                <Camera ref={cameraRef} variant="outline" size={16} animate="hover" />
              </button>
              <input
                ref={inputRef}
                className="file-input"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
              />
            </>
          ) : null}
        </div>

        <div className="hero-slide-copy">
          <span className="hero-slide-eyebrow">{slide.eyebrow}</span>
          <h2 className="hero-slide-title">{slide.title}</h2>
          <p className="hero-slide-subtitle">{slide.subtitle}</p>
          <p className="hero-slide-caption">{slide.caption}</p>
        </div>
      </div>
    </div>
  );
}

function QuoteSection({
  id,
  eyebrow,
  quote,
  author,
  alt,
  ariaLabel,
  src,
  fallbackSrc,
  fullBody,
  needsRotate,
  nextTargetId,
  nextAriaLabel,
}) {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [needsRotate]);

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`quote-section${visible ? ' is-visible' : ''}`}
      aria-label={ariaLabel}
    >
      <div className="quote-stage">
        <div className="quote-content">
          <span className="quote-eyebrow">{eyebrow}</span>
          <span className="quote-mark" aria-hidden="true">
            &ldquo;
          </span>
          <blockquote className="quote-text">&ldquo;{quote}&rdquo;</blockquote>
          <div className="quote-author-row">
            <span className="quote-author-line" aria-hidden="true" />
            <p className="quote-author">{author}</p>
          </div>
        </div>

        <div className="quote-visual" aria-hidden="true">
          <div
            className={`quote-portrait-shadow${fullBody ? ' is-full-body' : ''}`}
          >
            <img
              src={src || fallbackSrc}
              alt={alt}
              onError={(e) => {
                if (fallbackSrc && e.currentTarget.src !== fallbackSrc) {
                  e.currentTarget.src = fallbackSrc;
                }
              }}
            />
            <div className="quote-portrait-vignette" />
          </div>
        </div>
      </div>

      {nextTargetId ? (
        <button
          type="button"
          className="scroll-cue"
          aria-label={nextAriaLabel}
          onClick={() =>
            document.getElementById(nextTargetId)?.scrollIntoView({ behavior: 'smooth' })
          }
        >
          <span className="scroll-cue-line" aria-hidden="true" />
        </button>
      ) : null}
    </section>
  );
}

function DuoSpotlightSection({ needsRotate }) {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [needsRotate]);

  return (
    <section
      ref={sectionRef}
      id="duo-spotlight"
      className={`duo-section${visible ? ' is-visible' : ''}`}
      aria-label="Louie (Soy-Soy) and Ajman Full-Body Duo Portrait"
    >
      <div className="duo-stage">
        <div className="duo-header">
          <span className="duo-eyebrow">MR. CAED 2026 · BOTH IN ONE</span>
          <h2 className="duo-title">GO SOY SOY, GO AJMAN</h2>
          <p className="duo-meta">LOUIE (SOY2X) &amp; AJMAN · 2026</p>
        </div>

        <div className="duo-frame">
          <img
            src={duoFullbodyPhoto}
            alt="Louie (Soy-Soy) and Ajman standing together full-body in Mr. CAED 2026 tuxedos, crowns, and sashes"
          />
          <div className="duo-vignette" aria-hidden="true" />
        </div>
      </div>

      <button
        type="button"
        className="scroll-cue"
        aria-label="Scroll to Just In section"
        onClick={() =>
          document.getElementById('just-in-benhard')?.scrollIntoView({ behavior: 'smooth' })
        }
      >
        <span className="scroll-cue-line" aria-hidden="true" />
      </button>
    </section>
  );
}

function JustInSection({ item, needsRotate }) {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [needsRotate]);

  return (
    <section
      ref={sectionRef}
      id={item.id}
      className={`justin-section${visible ? ' is-visible' : ''}`}
      aria-label={`${item.badge} ${item.headline}`}
    >
      <div className="justin-stage">
        <div className="justin-content">
          <div className="justin-badge">
            <span className="justin-badge-dot" aria-hidden="true" />
            <Megaphone variant="outline" size={16} animate="hover" />
            <span>{item.badge}</span>
          </div>

          <h2 className="justin-headline">{item.headline}</h2>

          <div className="justin-footer">
            <span className="justin-footer-line" aria-hidden="true" />
            <p className="justin-meta">{item.meta}</p>
          </div>
        </div>

        <div className="justin-visual">
          <div className="justin-photo-frame">
            <img src={item.image} alt={item.alt} />
            <div className="justin-photo-vignette" aria-hidden="true" />
          </div>
        </div>
      </div>

      {item.nextTargetId ? (
        <button
          type="button"
          className="scroll-cue"
          aria-label={item.nextAriaLabel}
          onClick={() =>
            document.getElementById(item.nextTargetId)?.scrollIntoView({ behavior: 'smooth' })
          }
        >
          <span className="scroll-cue-line" aria-hidden="true" />
        </button>
      ) : null}
    </section>
  );
}

export default function App() {
  const [uploadedPhotos, setUploadedPhotos] = useState(() => ({
    soy: readLocalCache('soy'),
    nolan: readLocalCache('nolan'),
  }));
  const [activeSlide, setActiveSlide] = useState(0);
  const [isSlidePaused, setIsSlidePaused] = useState(false);
  const [savingPerson, setSavingPerson] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [needsRotate, setNeedsRotate] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767px) and (orientation: portrait)').matches
      : false
  );

  const rotatePhoneRef = useRef(null);
  const toastTimerRef = useRef(null);
  const touchStartXRef = useRef(null);

  const showToast = useCallback((message) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage('');
    }, 2200);
  }, []);

  // Load any user-uploaded custom overrides from Node.js local storage
  useEffect(() => {
    let active = true;
    fetch('/api/photos', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        // Only apply custom uploads if the user explicitly replaced them via the UI
        // (by default, the polished Mr. CAED 2026 portraits are shown)
        setUploadedPhotos((prev) => ({
          soy: prev.soy || '',
          nolan: prev.nolan || '',
        }));
      })
      .catch(() => {
        // Static deployment or offline — use bundled portraits
      });

    return () => {
      active = false;
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Auto-advance the hero individual + duo slide animation
  useEffect(() => {
    if (needsRotate || isSlidePaused) return undefined;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [needsRotate, isSlidePaused]);

  // Sync mobile portrait orientation gate & trigger Jiggicons Phone spring motion
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px) and (orientation: portrait)');
    const update = () => setNeedsRotate(mq.matches);
    update();

    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
    } else if (typeof mq.addListener === 'function') {
      mq.addListener(update);
    }
    window.addEventListener('orientationchange', update);
    window.addEventListener('resize', update);

    return () => {
      if (typeof mq.removeEventListener === 'function') {
        mq.removeEventListener('change', update);
      } else if (typeof mq.removeListener === 'function') {
        mq.removeListener(update);
      }
      window.removeEventListener('orientationchange', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  useEffect(() => {
    if (!needsRotate) return undefined;
    rotatePhoneRef.current?.play?.();
    const timer = window.setInterval(() => {
      rotatePhoneRef.current?.play?.();
    }, 2800);
    return () => window.clearInterval(timer);
  }, [needsRotate]);

  // Save uploaded image both to Node.js local disk (/api/photos/:person) and localStorage
  const handleSelectFile = useCallback(
    async (person, file) => {
      if (!file || !file.type.startsWith('image/')) return;
      setSavingPerson(person);

      let previewUrl = '';
      try {
        previewUrl = await readAsDataUrl(file);
        if (previewUrl) {
          setUploadedPhotos((prev) => ({ ...prev, [person]: previewUrl }));
        }
      } catch {
        // Continue to server upload
      }

      try {
        const formData = new FormData();
        formData.append('photo', file);

        const res = await fetch(`/api/photos/${person}`, {
          method: 'POST',
          body: formData,
        });

        if (!res.ok) {
          throw new Error('Server rejected photo upload');
        }

        const data = await res.json();
        const savedUrl = data.photo?.url || previewUrl;
        setUploadedPhotos((prev) => ({ ...prev, [person]: savedUrl }));
        writeLocalCache(person, savedUrl);
        showToast(`Saved ${data.photo?.filename || person}`);
      } catch {
        if (previewUrl) {
          writeLocalCache(person, previewUrl);
          showToast('Saved to browser storage');
        }
      } finally {
        setSavingPerson(null);
      }
    },
    [showToast]
  );

  const handleTouchStart = (event) => {
    touchStartXRef.current = event.touches?.[0]?.clientX ?? null;
    setIsSlidePaused(true);
  };

  const handleTouchEnd = (event) => {
    const startX = touchStartXRef.current;
    const endX = event.changedTouches?.[0]?.clientX ?? null;
    if (startX !== null && endX !== null) {
      const delta = endX - startX;
      if (Math.abs(delta) > 40) {
        setActiveSlide((prev) =>
          delta < 0
            ? (prev + 1) % HERO_SLIDES.length
            : (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
        );
      }
    }
    touchStartXRef.current = null;
    setIsSlidePaused(false);
  };

  return (
    <>
      <div
        className="rotate-gate"
        id="rotate-gate"
        role="dialog"
        aria-modal="true"
        aria-hidden={!needsRotate}
        aria-labelledby="rotate-title"
        aria-describedby="rotate-desc"
      >
        <div
          className="rotate-icon-wrap"
          aria-hidden="true"
          onClick={() => rotatePhoneRef.current?.play?.()}
        >
          <span className="rotate-phone-anim">
            <Phone
              ref={rotatePhoneRef}
              variant="outline"
              size={38}
              animate="mount"
            />
          </span>
        </div>
        <div className="rotate-copy">
          <h1 className="rotate-title" id="rotate-title">
            Rotate Your Phone
          </h1>
          <p className="rotate-desc" id="rotate-desc">
            Please turn your device to landscape mode to view this page.
          </p>
        </div>
        <div className="rotate-badge" aria-hidden="true">
          <span className="rotate-badge-dot" />
          <span>Landscape Mode</span>
        </div>
      </div>

      <main className="page" id="main-page" aria-hidden={needsRotate}>
        <div className="hero-section">
          <section
            className="hero-carousel"
            aria-label="Louie, Ajman, and Duo Showcase Slides"
            onMouseEnter={() => setIsSlidePaused(true)}
            onMouseLeave={() => setIsSlidePaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="hero-carousel-viewport">
              <div
                className="hero-carousel-track"
                style={{ transform: `translate3d(-${activeSlide * 100}%, 0, 0)` }}
              >
                {HERO_SLIDES.map((slide, idx) => (
                  <HeroSlideCard
                    key={slide.id}
                    slide={slide}
                    isActive={activeSlide === idx}
                    customSrc={slide.person ? uploadedPhotos[slide.person] : ''}
                    isSaving={slide.person ? savingPerson === slide.person : false}
                    onSelectFile={handleSelectFile}
                  />
                ))}
              </div>
            </div>

            <div className="hero-slide-nav" role="tablist" aria-label="Choose slide">
              {HERO_SLIDES.map((slide, idx) => {
                const active = activeSlide === idx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`hero-slide-tab${active ? ' is-active' : ''}`}
                    onClick={() => setActiveSlide(idx)}
                  >
                    <span>{slide.tabLabel}</span>
                    <span className="hero-slide-progress" aria-hidden="true">
                      <span
                        key={active ? `bar-${activeSlide}-${isSlidePaused}` : 'idle'}
                        className={`hero-slide-progress-fill${
                          active && !isSlidePaused ? ' is-running' : ''
                        }${active && isSlidePaused ? ' is-paused' : ''}`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section
            className="marquee-section"
            aria-label="GO SOY SOY, GO AJMAN — GRAB THE MR. CAED 2026 LOUIE"
          >
            <div className="marquee-track">
              <div className="marquee-group">
                {MARQUEE_REPEATS.map((repeatIdx) =>
                  MARQUEE_PHRASES.map(({ text, Icon, tone }, phraseIdx) => (
                    <span
                      className={`marquee-item marquee-item--${tone}`}
                      key={`a-${repeatIdx}-${phraseIdx}`}
                    >
                      {text}
                      <span className="marquee-sep" aria-hidden="true">
                        <Icon variant="outline" size={28} animate="hover" />
                      </span>
                    </span>
                  ))
                )}
              </div>
              <div className="marquee-group" aria-hidden="true">
                {MARQUEE_REPEATS.map((repeatIdx) =>
                  MARQUEE_PHRASES.map(({ text, Icon, tone }, phraseIdx) => (
                    <span
                      className={`marquee-item marquee-item--${tone}`}
                      key={`b-${repeatIdx}-${phraseIdx}`}
                    >
                      {text}
                      <span className="marquee-sep">
                        <Icon variant="outline" size={28} animate="hover" />
                      </span>
                    </span>
                  ))
                )}
              </div>
            </div>
          </section>

          <button
            type="button"
            className="scroll-cue"
            aria-label="Scroll to Louie's quote"
            onClick={() =>
              document.getElementById('louie-quote')?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            <span className="scroll-cue-line" aria-hidden="true" />
          </button>
        </div>

        {QUOTES.map((item) => (
          <QuoteSection
            key={item.id}
            id={item.id}
            eyebrow={item.eyebrow}
            quote={item.quote}
            author={item.author}
            alt={item.alt}
            ariaLabel={item.ariaLabel}
            src={item.customPhoto || DEFAULT_PHOTOS[item.person]}
            fallbackSrc={item.customPhoto || DEFAULT_PHOTOS[item.person]}
            fullBody={item.fullBody}
            needsRotate={needsRotate}
            nextTargetId={item.nextTargetId}
            nextAriaLabel={item.nextAriaLabel}
          />
        ))}

        <DuoSpotlightSection needsRotate={needsRotate} />

        {JUST_IN_ITEMS.map((item) => (
          <JustInSection key={item.id} item={item} needsRotate={needsRotate} />
        ))}

        {toastMessage ? (
          <div className="save-toast" role="status" aria-live="polite">
            <Saved variant="outline" size={14} animate="mount" />
            <span>{toastMessage}</span>
          </div>
        ) : null}
      </main>
    </>
  );
}
