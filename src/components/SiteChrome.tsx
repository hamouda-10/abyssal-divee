import { useEffect, useRef, useState } from 'react';

const NAV_ITEMS = [
  { id: 'dives', label: 'DIVES' },
  { id: 'creatures', label: 'CREATURES' },
  { id: 'research', label: 'RESEARCH' },
  { id: 'crew', label: 'CREW' },
  { id: 'about', label: 'ABOUT' },
] as const;

const MAX_OCEAN_DEPTH_M = 10935;

export function SiteChrome() {
  const ringRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState<string>('top');
  const [depthMeters, setDepthMeters] = useState<number>(0);
  const [scrollPct, setScrollPct] = useState<number>(0);

  // Sync nav scale (--n) and ring size (--ring) on resize
  useEffect(() => {
    const root = document.documentElement;
    const syncChromeVars = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const portrait = vw < 820 || vh > vw * 1.05;
      let s: number;
      let n: number;
      if (portrait) {
        n = Math.max(0.62, Math.min(1, vw / 760));
        s = Math.min((vh * 0.45) / 885, (vw * 2.2) / 1440);
      } else {
        s = Math.max((vw / 1440) * 0.88, vh / 968);
        n = Math.min(1.12, s);
      }
      const ringPx = Math.max(46, 70 * s);
      root.style.setProperty('--n', String(n));
      root.style.setProperty('--ring', `${ringPx}px`);
    };

    syncChromeVars();
    window.addEventListener('resize', syncChromeVars);
    return () => window.removeEventListener('resize', syncChromeVars);
  }, []);

  // Persistent difference-blended outline ring cursor across entire website
  useEffect(() => {
    const ring = ringRef.current;
    if (!ring) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reducedMotion) return;

    const onMove = (e: PointerEvent) => {
      ring.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      ring.classList.add('visible');

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('a, button, input, select, textarea, [data-cursor="expand"]');
      if (interactive) {
        ring.classList.add('expanded');
      } else {
        ring.classList.remove('expanded');
      }
    };

    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        ring.classList.remove('visible', 'expanded');
      }
    };

    const onLeave = () => {
      ring.classList.remove('visible', 'expanded');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
    };
  }, []);

  // Track scroll depth + active section
  useEffect(() => {
    let ticking = false;
    const sectionIds = ['top', 'dives', 'creatures', 'research', 'crew', 'about'];

    const update = () => {
      ticking = false;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const pct = Math.max(0, Math.min(1, scrollY / maxScroll));
      setScrollPct(pct);
      setDepthMeters(Math.round(pct * MAX_OCEAN_DEPTH_M));

      const probe = scrollY + window.innerHeight * 0.35;
      let current = 'top';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= probe) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const scrollToSection = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Fixed difference-blended navigation bar */}
      <nav className="nav" aria-label="Primary">
        <a
          className="logo"
          href="#top"
          onClick={(e) => scrollToSection(e, 'top')}
          aria-label="ABYSSAL Home"
        >
          <svg
            viewBox="0 0 44 47"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M23 25.5c-1.6 1.2-4.2.2-4.2-2.2 0-3.3 3.9-4.9 6.7-3.1 3.9 2.5 3.3 8.6-.6 10.8-5.2 3-11.6-.6-12.3-6.4-.9-7.1 5.4-12.6 12.4-12 8.6.7 13.5 9.6 11.1 17.6-2.9 9.6-14.6 13.5-23.2 8.7C4.5 34.6 1.6 25.1 5.6 16.9 9 9.8 16.4 5.4 24.2 5.2"
              stroke="currentColor"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          </svg>
          <span>ABYSSAL</span>
        </a>

        <ul className="links">
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(e) => scrollToSection(e, item.id)}
                className={activeSection === item.id ? 'is-active' : undefined}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Subtle right-edge scroll depth ruler (difference-blended so it reads on both sand & ink) */}
      <aside className="depth-ruler" aria-hidden="true">
        <div className="depth-track">
          <div
            className="depth-fill"
            style={{ transform: `scaleY(${Math.max(0.02, scrollPct)})` }}
          />
          <div
            className="depth-marker"
            style={{ top: `${scrollPct * 100}%` }}
          />
        </div>
        <span className="depth-readout">
          {depthMeters.toLocaleString('en-US')} m
        </span>
      </aside>

      {/* Persistent difference-blended outline cursor ring */}
      <div ref={ringRef} className="ring" aria-hidden="true" />
    </>
  );
}
