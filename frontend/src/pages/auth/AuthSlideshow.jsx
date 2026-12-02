import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

/**
 * Full-bleed background photo slideshow for the login and registration pages.
 *
 * How it works:
 *  - Every slide is an <img> stacked on top of the others. Only the active one has opacity 1,
 *    so changing `active` makes the browser crossfade them (CSS opacity transition, 1.2 s).
 *  - A single setTimeout moves to the next slide. It is created again whenever the slide changes
 *    and cleared in the effect cleanup, so clicking a dot restarts the timer and nothing keeps
 *    running after the page unmounts.
 *  - Photos are only added to the page when they are about to be shown (the current one and the
 *    next one). Once added they stay, so the browser never downloads the same photo twice.
 *  - Users who ask their OS for reduced motion get no automatic changes and no zoom; the dots still work.
 *
 * Photos live in public/images/auth (see CREDITS.md there) in two sizes; the browser picks the size.
 */

const SLIDES = [
  { name: "flag", label: "The Indian national flag flying against the sky", lgWidth: 1100, position: "50% 65%" },
  { name: "north-block", label: "North Block, New Delhi", lgWidth: 1600, position: "40% 50%" },
  { name: "night-study", label: "Late-night exam preparation", lgWidth: 1100, position: "50% 55%" },
  { name: "graduates", label: "Graduates celebrating", lgWidth: 1600, position: "50% 40%" },
  { name: "exam-desk", label: "Study desk with notes and books", lgWidth: 1100, position: "50% 60%" },
];

export const SLIDE_INTERVAL_MS = 4500;
const FADE_MS = 1200;

function subscribeToMotionPreference(callback) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

const nextIndex = (index) => (index + 1) % SLIDES.length;

export default function AuthSlideshow({ className = "", footer, children }) {
  const [active, setActive] = useState(0);
  // Slides whose <img> is already in the page. Starts with the first photo and the one after it.
  const [loaded, setLoaded] = useState(() => new Set([0, 1]));
  const reducedMotion = usePrefersReducedMotion();

  const goTo = useCallback((index) => {
    setActive(index);
    setLoaded((previous) => {
      if (previous.has(index) && previous.has(nextIndex(index))) return previous;
      return new Set([...previous, index, nextIndex(index)]);
    });
  }, []);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const timer = setTimeout(() => goTo(nextIndex(active)), SLIDE_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [active, reducedMotion, goTo]);

  return (
    <section className={`relative isolate overflow-hidden bg-navy-950 ${className}`} aria-label="Photo slideshow">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        {SLIDES.map((slide, index) => {
          if (!loaded.has(index)) return null;
          const isActive = index === active;
          return (
            <img
              key={slide.name}
              src={`/images/auth/${slide.name}-lg.jpg`}
              srcSet={`/images/auth/${slide.name}-sm.jpg 800w, /images/auth/${slide.name}-lg.jpg ${slide.lgWidth}w`}
              // A landscape photo covering the tall desktop panel is drawn ~1.5x the panel height wide.
              sizes={slide.lgWidth === 1600 ? "(min-width: 1024px) 150vh, 100vw" : "(min-width: 1024px) 52vw, 100vw"}
              alt=""
              decoding="async"
              fetchPriority={index === 0 ? "high" : "low"}
              className="absolute inset-0 size-full object-cover"
              style={{
                objectPosition: slide.position,
                opacity: isActive ? 1 : 0,
                // Active photo zooms in slowly; a hidden photo resets its zoom only after it has faded out.
                transform: isActive && !reducedMotion ? "scale(1.08)" : "scale(1)",
                transition: isActive
                  ? `opacity ${FADE_MS}ms ease-in-out, transform 7000ms ease-out`
                  : `opacity ${FADE_MS}ms ease-in-out, transform 0ms linear ${FADE_MS}ms`,
              }}
            />
          );
        })}

        {/* Dark-blue shade, strongest at the bottom where the quote sits, so the photo stays vivid above it. */}
        <div className="absolute inset-0 bg-linear-to-t from-navy-950/95 via-navy-950/35 to-navy-950/10" />
        <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-navy-950/45 to-transparent" />
      </div>

      {children}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex items-center gap-2">
          {SLIDES.map((slide, index) => {
            const isActive = index === active;
            return (
              <button
                key={slide.name}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Show photo ${index + 1} of ${SLIDES.length}: ${slide.label}`}
                aria-current={isActive ? "true" : undefined}
                className={`relative h-2 overflow-hidden rounded-full transition-all duration-500 ${
                  isActive ? "w-9 bg-white/30" : "w-2 bg-white/45 hover:bg-white/80"
                }`}
              >
                {isActive && (
                  <span
                    key={active}
                    className="auth-progress absolute inset-0 rounded-full bg-white"
                    style={{ animationDuration: `${SLIDE_INTERVAL_MS}ms` }}
                  />
                )}
              </button>
            );
          })}
        </div>
        {footer}
      </div>
    </section>
  );
}
