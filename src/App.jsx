import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Megaphone, Saved, Star, Trophy } from 'jiggicons-react';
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

const NAV_ITEMS = [
  { id: 'cheer-marquee', label: 'Cheer' },
  { id: 'individual-louie', label: 'Louie' },
  { id: 'individual-ajman', label: 'Ajman' },
  { id: 'duo-spotlight', label: 'Both' },
  { id: 'just-in-benhard', label: 'Just In' },
];

const MARQUEE_PHRASES = [
  { text: 'GO SOY SOY, GO AJMAN', Icon: Star, tone: 'primary' },
  { text: 'GRAB THE MR. CAED 2026 LOUIE', Icon: Trophy, tone: 'secondary' },
];
const MARQUEE_REPEATS = [0, 1];

const INDIVIDUALS = [
  {
    id: 'individual-louie',
    person: 'soy',
    name: 'LOUIE',
    nickname: 'SOY-SOY',
    eyebrow: 'MR. CAED 2026 · INDIVIDUAL',
    quote: 'SABE NANG DI AKO NAG-NANAPKEN EH',
    author: '-Louie (soy2x), 2026',
    defaultPhoto: louieQuotePhoto,
    alt: 'Louie (Soy-Soy) — Mr. CAED 2026',
    ariaLabel: 'Louie (Soy-Soy) full-screen showcase and quote',
    nextTargetId: 'individual-ajman',
    nextAriaLabel: 'Scroll to Ajman full-screen showcase',
  },
  {
    id: 'individual-ajman',
    person: 'nolan',
    name: 'AJMAN',
    nickname: 'LEAD TO VICTORY',
    eyebrow: 'MR. CAED 2026 · INDIVIDUAL',
    quote: 'COME TO THE DARK ABYSS, AND I WILL LEAD YOU TO VICTORY',
    author: '-Ajman 2026',
    defaultPhoto: nolanQuotePhoto,
    alt: 'Ajman — Mr. CAED 2026',
    ariaLabel: 'Ajman full-screen showcase and quote',
    nextTargetId: 'duo-spotlight',
    nextAriaLabel: 'Scroll to Louie and Ajman both-in-one showcase',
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

function useRevealOnScroll(ref) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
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
      { threshold: 0.16 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);

  return visible;
}

function IndividualSection({ item, customSrc, isSaving, onSelectFile }) {
  const sectionRef = useRef(null);
  const inputRef = useRef(null);
  const cameraRef = useRef(null);
  const visible = useRevealOnScroll(sectionRef);

  const imageSrc = customSrc || item.defaultPhoto;

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) onSelectFile(item.person, file);
    event.target.value = '';
  };

  return (
    <section
      ref={sectionRef}
      id={item.id}
      className={`individual-section${visible ? ' is-visible' : ''}`}
      aria-label={item.ariaLabel}
    >
      <div className="individual-stage">
        <div className="individual-content">
          <span className="section-eyebrow">{item.eyebrow}</span>
          <div className="individual-name-group">
            <h2 className="individual-name">{item.name}</h2>
            <span className="individual-nickname">{item.nickname}</span>
          </div>

          <div className="individual-quote-wrap">
            <span className="quote-mark" aria-hidden="true">
              &ldquo;
            </span>
            <blockquote className="quote-text">&ldquo;{item.quote}&rdquo;</blockquote>
            <div className="quote-author-row">
              <span className="quote-author-line" aria-hidden="true" />
              <p className="quote-author">{item.author}</p>
            </div>
          </div>
        </div>

        <div className="individual-visual">
          <div className="individual-portrait-frame">
            <img
              src={imageSrc}
              alt={item.alt}
              onError={(e) => {
                if (e.currentTarget.src !== item.defaultPhoto) {
                  e.currentTarget.src = item.defaultPhoto;
                }
              }}
            />
            <div className="portrait-vignette" aria-hidden="true" />

            <button
              type="button"
              className={`photo-upload-btn${isSaving ? ' is-saving' : ''}`}
              aria-label={`Upload custom photo for ${item.name}`}
              title={`Update ${item.name}'s local photo`}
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

function DuoSpotlightSection() {
  const sectionRef = useRef(null);
  const visible = useRevealOnScroll(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="duo-spotlight"
      className={`duo-section${visible ? ' is-visible' : ''}`}
      aria-label="Louie (Soy-Soy) and Ajman Full-Body Duo Portrait"
    >
      <div className="duo-stage">
        <div className="duo-header">
          <span className="section-eyebrow">MR. CAED 2026 · BOTH IN ONE</span>
          <h2 className="duo-title">SOY-SOY &amp; AJMAN</h2>
          <p className="duo-meta">GO SOY SOY, GO AJMAN · LOUIE (SOY2X) &amp; AJMAN · 2026</p>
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
        aria-label="Scroll to Just In support sections"
        onClick={() =>
          document.getElementById('just-in-benhard')?.scrollIntoView({ behavior: 'smooth' })
        }
      >
        <span className="scroll-cue-line" aria-hidden="true" />
      </button>
    </section>
  );
}

function JustInSection({ item }) {
  const sectionRef = useRef(null);
  const visible = useRevealOnScroll(sectionRef);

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
  const [activeNavId, setActiveNavId] = useState('cheer-marquee');
  const [savingPerson, setSavingPerson] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage('');
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Track active section for minimalist top navigation pill
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;

    const sectionIds = [
      'cheer-marquee',
      'individual-louie',
      'individual-ajman',
      'duo-spotlight',
      'just-in-benhard',
      'just-in-jeo',
    ];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            setActiveNavId(id === 'just-in-jeo' ? 'just-in-benhard' : id);
          }
        }
      },
      { threshold: 0.45 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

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

  return (
    <>
      <nav className="floating-nav" aria-label="Page sections">
        {NAV_ITEMS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className={`floating-nav-btn${activeNavId === id ? ' is-active' : ''}`}
            onClick={() =>
              document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            {label}
          </button>
        ))}
      </nav>

      <main className="page" id="main-page">
        {/* Section 1: Dedicated Left-to-Right Kinetic Animation Section */}
        <section
          id="cheer-marquee"
          className="marquee-hero-section"
          aria-label="GO SOY SOY, GO AJMAN — GRAB THE MR. CAED 2026 LOUIE"
        >
          <div className="marquee-hero-top">
            <span className="section-eyebrow">MR. CAED 2026 · OFFICIAL SUPPORT</span>
            <p className="marquee-hero-sub">LOUIE (SOY-SOY) &amp; AJMAN</p>
          </div>

          <div className="marquee-band">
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
                        <Icon variant="outline" size={32} animate="hover" />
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
                        <Icon variant="outline" size={32} animate="hover" />
                      </span>
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="marquee-hero-actions">
            <button
              type="button"
              className="hero-jump-btn"
              onClick={() =>
                document
                  .getElementById('individual-louie')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              Louie
            </button>
            <button
              type="button"
              className="hero-jump-btn"
              onClick={() =>
                document
                  .getElementById('individual-ajman')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              Ajman
            </button>
            <button
              type="button"
              className="hero-jump-btn hero-jump-btn--primary"
              onClick={() =>
                document
                  .getElementById('duo-spotlight')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              Both Together
            </button>
          </div>

          <button
            type="button"
            className="scroll-cue"
            aria-label="Scroll to Louie showcase"
            onClick={() =>
              document
                .getElementById('individual-louie')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            <span className="scroll-cue-line" aria-hidden="true" />
          </button>
        </section>

        {/* Sections 2 & 3: Dedicated Full-Screen Individual Showcases (Louie & Ajman) */}
        {INDIVIDUALS.map((item) => (
          <IndividualSection
            key={item.id}
            item={item}
            customSrc={uploadedPhotos[item.person]}
            isSaving={savingPerson === item.person}
            onSelectFile={handleSelectFile}
          />
        ))}

        {/* Section 4: Dedicated Full-Screen Both-in-One Duo Showcase */}
        <DuoSpotlightSection />

        {/* Sections 5 & 6: Breaking Support Sections (Benhard Awanon & Jeo Ong) */}
        {JUST_IN_ITEMS.map((item) => (
          <JustInSection key={item.id} item={item} />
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
