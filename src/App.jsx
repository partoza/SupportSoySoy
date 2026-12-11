import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Phone, Saved, Star, Trophy } from 'jiggicons-react';
import defaultSoyPhoto from '../images/soy.jpg';
import defaultNolanPhoto from '../images/nolan.jpg';
import louieQuotePhoto from '../images/louie-quote.jpg';
import nolanQuotePhoto from '../images/nolan-quote.jpg';

const DEFAULT_PHOTOS = {
  soy: defaultSoyPhoto,
  nolan: defaultNolanPhoto,
};

const PEOPLE = [
  { id: 'soy', label: 'Soy Soy' },
  { id: 'nolan', label: 'Nolan' },
];

const QUOTES = [
  {
    id: 'louie-quote',
    person: 'soy',
    customPhoto: louieQuotePhoto,
    fullBody: true,
    quote: 'NOTHING LAST FOREVER, WE CAN CHANGE THE FUTURE.',
    author: '-Louie (soy2x), 2026',
    alt: 'Louie (soy2x) — Mr. CAED 2026',
    ariaLabel: 'Quote from Louie (soy2x)',
    nextTargetId: 'nolan-quote',
    nextAriaLabel: "Scroll to Nolan's quote",
  },
  {
    id: 'nolan-quote',
    person: 'nolan',
    customPhoto: nolanQuotePhoto,
    fullBody: true,
    quote: 'COME TO THE DARK ABYSS, AND I WILL LEAD YOU TO VICTORY',
    author: '-Nolan 2026',
    alt: 'Nolan — Mr. CAED 2026',
    ariaLabel: 'Quote from Nolan',
    nextTargetId: null,
    nextAriaLabel: null,
  },
];

const STORAGE_PREFIX = 'supportsoy2_photo_';
const MARQUEE_PHRASES = [
  { text: 'GO SOY SOY, GO NOLAN', Icon: Star },
  { text: 'GRAB THE MR. CAED 2026 LOUIE', Icon: Trophy },
];
const MARQUEE_REPEATS = [0, 1];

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

function PortraitCard({ person, label, src, isSaving, onSelectFile }) {
  const inputRef = useRef(null);
  const cameraIconRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const openPicker = () => {
    inputRef.current?.click();
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openPicker();
    }
  };

  const handleChange = (event) => {
    const file = event.target.files?.[0];
    if (file) onSelectFile(person, file);
    event.target.value = '';
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    if (!isDragOver) {
      setIsDragOver(true);
      cameraIconRef.current?.play?.();
    }
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragOver(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) onSelectFile(person, file);
  };

  const frameClass = [
    'portrait-frame',
    src ? 'has-image' : '',
    isDragOver ? 'drag-over' : '',
    isSaving ? 'is-saving' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="portrait-card">
      <div
        className={frameClass}
        role="button"
        tabIndex={0}
        aria-label={`Add or change ${label}'s image`}
        title={`Click or drop an image for ${label}`}
        onClick={openPicker}
        onKeyDown={handleKeyDown}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {src ? (
          <img
            src={src}
            alt={label}
            onError={(e) => {
              const fallback = DEFAULT_PHOTOS[person];
              if (fallback && e.currentTarget.src !== fallback) {
                e.currentTarget.src = fallback;
              }
            }}
          />
        ) : null}
        <div className="portrait-placeholder">
          <Camera
            ref={cameraIconRef}
            variant="outline"
            size={24}
            animate="hover"
          />
          <span>Add Photo</span>
        </div>
        <input
          ref={inputRef}
          className="file-input"
          type="file"
          accept="image/*"
          onChange={handleChange}
        />
      </div>
      <span className="portrait-name">{label}</span>
    </div>
  );
}

function QuoteSection({
  id,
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
          <span className="quote-mark" aria-hidden="true">
            &ldquo;
          </span>
          <blockquote className="quote-text">
            &ldquo;{quote}&rdquo;
          </blockquote>
          <p className="quote-author">{author}</p>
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

export default function App() {
  const [photos, setPhotos] = useState(() => ({
    soy: readLocalCache('soy') || DEFAULT_PHOTOS.soy,
    nolan: readLocalCache('nolan') || DEFAULT_PHOTOS.nolan,
  }));
  const [savingPerson, setSavingPerson] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [needsRotate, setNeedsRotate] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767px) and (orientation: portrait)').matches
      : false
  );

  const rotatePhoneRef = useRef(null);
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

  // Load saved local images from Node.js backend on startup
  useEffect(() => {
    let active = true;
    fetch('/api/photos', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setPhotos((prev) => ({
          soy: data.soy?.url || prev.soy || '',
          nolan: data.nolan?.url || prev.nolan || '',
        }));
        if (data.soy?.url) writeLocalCache('soy', data.soy.url);
        if (data.nolan?.url) writeLocalCache('nolan', data.nolan.url);
      })
      .catch(() => {
        // Fallback to browser localStorage cache if server is unavailable
      });

    return () => {
      active = false;
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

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
          setPhotos((prev) => ({ ...prev, [person]: previewUrl }));
        }
      } catch {
        // Continue to server upload even if local preview fails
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
        setPhotos((prev) => ({ ...prev, [person]: savedUrl }));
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
          <section className="portraits" aria-label="Soy Soy and Nolan">
            {PEOPLE.map(({ id, label }) => (
              <PortraitCard
                key={id}
                person={id}
                label={label}
                src={photos[id]}
                isSaving={savingPerson === id}
                onSelectFile={handleSelectFile}
              />
            ))}
          </section>

          <section
            className="marquee-section"
            aria-label="GO SOY SOY, GO NOLAN — GRAB THE MR. CAED 2026 LOUIE"
          >
            <div className="marquee-track">
              <div className="marquee-group">
                {MARQUEE_REPEATS.map((repeatIdx) =>
                  MARQUEE_PHRASES.map(({ text, Icon }, phraseIdx) => (
                    <span className="marquee-item" key={`a-${repeatIdx}-${phraseIdx}`}>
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
                  MARQUEE_PHRASES.map(({ text, Icon }, phraseIdx) => (
                    <span className="marquee-item" key={`b-${repeatIdx}-${phraseIdx}`}>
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
            quote={item.quote}
            author={item.author}
            alt={item.alt}
            ariaLabel={item.ariaLabel}
            src={item.customPhoto || photos[item.person]}
            fallbackSrc={item.customPhoto || DEFAULT_PHOTOS[item.person]}
            fullBody={item.fullBody}
            needsRotate={needsRotate}
            nextTargetId={item.nextTargetId}
            nextAriaLabel={item.nextAriaLabel}
          />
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
