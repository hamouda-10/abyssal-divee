import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import blobsUrl from '../assets/blobs.png';
import { SHEET_A_URL, SHEET_B_URL } from '../data/expeditionData';
import {
  FrameLayout,
  InkEngine,
  IntroOffsets,
  TrailPoint,
} from '../inkEngine';

const STEP_FRAME_PX = 16;
const MAX_POINTS = 1400;
const INTRO_DELAY_MS = 150;
const INTRO_TOTAL_MS = INTRO_DELAY_MS + 3650;

function expo(tau: number, D: number, t: number): number {
  if (t <= 0) return 0;
  if (t >= D) return 1;
  return (1 - Math.exp(-t / tau)) / (1 - Math.exp(-D / tau));
}

function sampleLinearKeyframes(
  D: number,
  buildTransform: (t: number) => string,
): Keyframe[] {
  const frames: Keyframe[] = [];
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * D;
    frames.push({ transform: buildTransform(t) });
  }
  return frames;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    if (typeof img.decode === 'function') {
      img
        .decode()
        .then(() => resolve(img))
        .catch(() => {
          if (img.complete && img.naturalWidth > 0) {
            resolve(img);
          } else {
            img.onload = () => resolve(img);
            img.onerror = reject;
          }
        });
    } else {
      img.onload = () => resolve(img);
      img.onerror = reject;
    }
  });
}

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const l1Ref = useRef<HTMLSpanElement>(null);
  const l2Ref = useRef<HTMLSpanElement>(null);
  const tagRef = useRef<HTMLParagraphElement>(null);
  const authorRef = useRef<HTMLParagraphElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

  const diverRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLDivElement>(null);
  const nautilusRef = useRef<HTMLDivElement>(null);
  const anglerRef = useRef<HTMLDivElement>(null);
  const jellyRef = useRef<HTMLDivElement>(null);

  // Parallax wrappers (separate from intro-animated .obj so transforms compose cleanly)
  const pxDiverRef = useRef<HTMLDivElement>(null);
  const pxJellyRef = useRef<HTMLDivElement>(null);
  const pxSubRef = useRef<HTMLDivElement>(null);
  const pxAnglerRef = useRef<HTMLDivElement>(null);
  const pxNautilusRef = useRef<HTMLDivElement>(null);
  const pxAnchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const title = titleRef.current;
    const l1 = l1Ref.current;
    const l2 = l2Ref.current;
    const tag = tagRef.current;
    const author = authorRef.current;
    const canvas = canvasRef.current;
    const scene = sceneRef.current;

    if (!hero || !title || !l1 || !l2 || !tag || !author || !canvas || !scene) {
      return;
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (reducedMotion) {
      title.classList.remove('pre');
      scene.classList.remove('pre');
    }

    let engine: InkEngine | null = null;
    try {
      engine = new InkEngine(canvas);
    } catch {
      canvas.classList.add('hidden');
    }

    const points: TrailPoint[] = [];
    let lastPos: { x: number; y: number } | null = null;
    let isPointerDown = false;
    let rafId = 0;
    let parallaxRafId = 0;
    let disposed = false;

    let introStarted = reducedMotion;
    let introStartMs = 0;
    let introDone = reducedMotion;
    const runningAnimations: Animation[] = [];

    // Smooth pointer parallax state (normalized -1..1)
    const targetMouse = { x: 0, y: 0 };
    const smoothMouse = { x: 0, y: 0 };

    let currentLayout: FrameLayout = {
      vw: window.innerWidth,
      vh: window.innerHeight,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      portrait: false,
      s: 1,
      ox: 0,
      oy: 0,
      n: 1,
      sT: 1,
      oxT: 0,
      oyT: 0,
      ring: 70,
    };

    const revealRefs = { hero, l1, l2, tag };

    const getIntroOffsets = (now: number): IntroOffsets => {
      if (reducedMotion || introDone) {
        return { b0: [0, 0], b1: [0, 0], b2: [0, 0] };
      }
      if (!introStarted) {
        return { b0: [0, 0], b1: [13, -43], b2: [0, -19] };
      }
      const elapsedSec = (now - introStartMs - INTRO_DELAY_MS) / 1000;
      const p1 = expo(1.3, 3.6, elapsedSec);
      const p2 = expo(0.4, 1.3, elapsedSec);
      return {
        b0: [0, 0],
        b1: [13 * (1 - p1), -43 * (1 - p1)],
        b2: [0, -19 * (1 - p2)],
      };
    };

    const drawFrame = (now: number) => {
      rafId = 0;
      if (disposed || !engine) return;

      if (introStarted && !introDone && now - introStartMs >= INTRO_TOTAL_MS) {
        introDone = true;
      }

      const introOffsets = getIntroOffsets(now);
      const livePoints = engine.render(currentLayout, points, now, introOffsets);

      if (livePoints > 0 || (introStarted && !introDone)) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const scheduleDraw = () => {
      if (disposed || !engine || rafId !== 0) return;
      rafId = window.requestAnimationFrame(drawFrame);
    };

    // Smooth parallax loop for creatures reacting to cursor & gentle scroll depth
    const parallaxLayers: Array<{
      el: HTMLDivElement | null;
      mx: number;
      my: number;
      scrollFactor: number;
    }> = [
      { el: pxDiverRef.current, mx: 26, my: 18, scrollFactor: -0.14 },
      { el: pxJellyRef.current, mx: -22, my: -16, scrollFactor: -0.2 },
      { el: pxSubRef.current, mx: 16, my: 12, scrollFactor: -0.09 },
      { el: pxAnglerRef.current, mx: -18, my: 11, scrollFactor: -0.11 },
      { el: pxNautilusRef.current, mx: 11, my: -9, scrollFactor: -0.06 },
      { el: pxAnchorRef.current, mx: 6, my: 4, scrollFactor: -0.03 },
    ];

    const stepParallax = () => {
      parallaxRafId = 0;
      if (disposed || reducedMotion) return;

      smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.065;
      smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.065;

      const sy = Math.min(window.scrollY, window.innerHeight * 1.2);
      for (const layer of parallaxLayers) {
        if (!layer.el) continue;
        const tx = smoothMouse.x * layer.mx;
        const ty = smoothMouse.y * layer.my + sy * layer.scrollFactor;
        layer.el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
      }

      const dx = Math.abs(targetMouse.x - smoothMouse.x);
      const dy = Math.abs(targetMouse.y - smoothMouse.y);
      if (dx > 0.001 || dy > 0.001) {
        parallaxRafId = window.requestAnimationFrame(stepParallax);
      }
    };

    const scheduleParallax = () => {
      if (disposed || reducedMotion || parallaxRafId !== 0) return;
      parallaxRafId = window.requestAnimationFrame(stepParallax);
    };

    const layout = () => {
      const vw = hero.clientWidth || window.innerWidth;
      const vh = hero.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const portrait = vw < 820 || vh > vw * 1.05;

      let s: number;
      let ox: number;
      let oy: number;
      let n: number;
      let sT: number;
      let oxT: number;
      let oyT: number;

      if (portrait) {
        hero.classList.add('portrait');
        n = Math.max(0.62, Math.min(1, vw / 760));
        sT = Math.min(0.75, (vw * 0.6) / 411);

        hero.style.setProperty('--n', String(n));
        hero.style.setProperty('--st', String(sT));

        const heroTop = hero.getBoundingClientRect().top;
        const authorBottom = author.getBoundingClientRect().bottom - heroTop;
        const avail = Math.max(vh * 0.4, vh - authorBottom - 8);
        s = Math.min(avail / 885, (vw * 2.2) / 1440);
        oy = vh - 968 * s;

        const rawOx = vw / 2 - 864 * s;
        const minOx = vw - 1440 * s;
        ox = minOx < 0 ? Math.max(minOx, Math.min(0, rawOx)) : minOx / 2;

        oxT = 0;
        oyT = 0;
      } else {
        hero.classList.remove('portrait');
        s = Math.max((vw / 1440) * 0.88, vh / 968);
        ox = (vw - 1440 * s) / 2;
        oy = Math.min(0, vh - 968 * s) * 0.3;
        n = s;
        sT = s;
        oxT = ox;
        oyT = oy;
      }

      const ringPx = Math.max(46, 70 * s);

      hero.style.setProperty('--s', String(s));
      hero.style.setProperty('--ox', `${ox}px`);
      hero.style.setProperty('--oy', `${oy}px`);
      hero.style.setProperty('--n', String(n));
      hero.style.setProperty('--st', String(sT));
      hero.style.setProperty('--ring', `${ringPx}px`);

      currentLayout = {
        vw,
        vh,
        dpr,
        portrait,
        s,
        ox,
        oy,
        n,
        sT,
        oxT,
        oyT,
        ring: ringPx,
      };

      if (engine) {
        engine.resize(currentLayout, revealRefs);
        scheduleDraw();
      }
    };

    const addStrokePoint = (clientX: number, clientY: number) => {
      if (reducedMotion || !engine) return;
      const rect = hero.getBoundingClientRect();
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
      const fx = (localX - currentLayout.ox) / currentLayout.s;
      const fy = (localY - currentLayout.oy) / currentLayout.s;
      const now = performance.now();

      if (!lastPos) {
        points.push({ x: fx, y: fy, t: now, w: 1.0 });
        lastPos = { x: fx, y: fy };
      } else {
        let dx = fx - lastPos.x;
        let dy = fy - lastPos.y;
        let dist = Math.hypot(dx, dy);

        while (dist >= STEP_FRAME_PX) {
          const ux = dx / dist;
          const uy = dy / dist;
          lastPos = {
            x: lastPos.x + ux * STEP_FRAME_PX,
            y: lastPos.y + uy * STEP_FRAME_PX,
          };
          points.push({ x: lastPos.x, y: lastPos.y, t: now, w: 0.31 });
          dx = fx - lastPos.x;
          dy = fy - lastPos.y;
          dist = Math.hypot(dx, dy);
        }
      }

      if (points.length > MAX_POINTS) {
        points.splice(0, points.length - MAX_POINTS);
      }

      scheduleDraw();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      const rect = hero.getBoundingClientRect();
      targetMouse.x = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      targetMouse.y = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      scheduleParallax();

      if (e.pointerType === 'mouse' || isPointerDown) {
        addStrokePoint(e.clientX, e.clientY);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      lastPos = null;
      if (reducedMotion) return;
      if (e.pointerType !== 'mouse') {
        isPointerDown = true;
        addStrokePoint(e.clientX, e.clientY);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        isPointerDown = false;
        lastPos = null;
      }
    };

    const onPointerLeave = () => {
      isPointerDown = false;
      lastPos = null;
      targetMouse.x = 0;
      targetMouse.y = 0;
      scheduleParallax();
    };

    const onScroll = () => {
      scheduleParallax();
    };

    const startIntro = () => {
      if (disposed || introStarted) return;
      introStarted = true;
      introStartMs = performance.now();

      layout();
      title.classList.remove('pre');
      scene.classList.remove('pre');

      if (reducedMotion) {
        introDone = true;
        scheduleDraw();
        return;
      }

      runningAnimations.push(
        title.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 700,
          delay: 300,
          easing: 'cubic-bezier(0.3, 0, 0.4, 1)',
          fill: 'backwards',
        }),
      );

      const animateLinear = (
        el: HTMLDivElement | null,
        D: number,
        buildTransform: (t: number) => string,
      ) => {
        if (!el) return;
        runningAnimations.push(
          el.animate(sampleLinearKeyframes(D, buildTransform), {
            duration: D * 1000,
            delay: INTRO_DELAY_MS,
            easing: 'linear',
            fill: 'backwards',
          }),
        );
      };

      animateLinear(diverRef.current, 3.65, (t) => {
        const p = expo(1.27, 3.65, t);
        const q = 1 - p;
        return `translate(${(33 * q).toFixed(3)}px, ${(-173 * q).toFixed(3)}px) scale(${(1 + 0.2 * q).toFixed(5)})`;
      });

      animateLinear(subRef.current, 3.3, (t) => {
        const p = expo(1.15, 3.3, t);
        const q = 1 - p;
        return `translate(${(29 * q).toFixed(3)}px, ${(-105 * q).toFixed(3)}px) scale(${(1 + 0.1 * q).toFixed(5)})`;
      });

      animateLinear(nautilusRef.current, 3.6, (t) => {
        const p = expo(1.3, 3.6, t);
        const q = 1 - p;
        return `translate(${(27 * q).toFixed(3)}px, ${(-86 * q).toFixed(3)}px) scale(${(1 + 0.06 * q).toFixed(5)})`;
      });

      animateLinear(anglerRef.current, 1.3, (t) => {
        const p = expo(0.4, 1.3, t);
        const q = 1 - p;
        return `translate(0px, ${(-19 * q).toFixed(3)}px)`;
      });

      animateLinear(jellyRef.current, 2.8, (t) => {
        const jx = expo(0.38, 2.8, t);
        const jy = expo(0.6, 2.8, t);
        const x = -619 * (1 - jx);
        const y = 151 * (1 - jy);
        const sc = 0.5 + 0.5 * jy;
        return `translate(${x.toFixed(3)}px, ${y.toFixed(3)}px) scale(${sc.toFixed(5)})`;
      });

      scheduleDraw();
    };

    layout();

    const failsafeTimer = window.setTimeout(() => {
      if (!introStarted) {
        startIntro();
      } else {
        title.classList.remove('pre');
        scene.classList.remove('pre');
      }
    }, 3000);

    const fontsPromise = document.fonts
      ? Promise.allSettled([
          document.fonts.ready,
          document.fonts.load('800 118px "Rubik"'),
          document.fonts.load('500 40px "Rubik"'),
          document.fonts.load('500 18px "Fira Mono"'),
          document.fonts.load('400 24px "Bebas Neue"'),
        ])
      : Promise.resolve();

    const blobsPromise = loadImage(blobsUrl)
      .then((img) => {
        if (!disposed && engine) {
          engine.uploadBlobs(img);
          scheduleDraw();
        }
      })
      .catch(() => {});

    const sheetAPromise = loadImage(SHEET_A_URL).catch(() => {});
    const sheetBPromise = loadImage(SHEET_B_URL).catch(() => {});

    Promise.all([
      fontsPromise,
      blobsPromise,
      sheetAPromise,
      sheetBPromise,
    ]).then(() => {
      if (disposed) return;
      if (reducedMotion) {
        layout();
      } else {
        startIntro();
      }
    });

    window.addEventListener('resize', layout);
    window.addEventListener('scroll', onScroll, { passive: true });
    hero.addEventListener('pointermove', onPointerMove);
    hero.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    hero.addEventListener('pointerleave', onPointerLeave);

    return () => {
      disposed = true;
      window.clearTimeout(failsafeTimer);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      if (parallaxRafId !== 0) window.cancelAnimationFrame(parallaxRafId);
      for (const anim of runningAnimations) {
        anim.cancel();
      }
      window.removeEventListener('resize', layout);
      window.removeEventListener('scroll', onScroll);
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      hero.removeEventListener('pointerleave', onPointerLeave);
      engine?.destroy();
    };
  }, []);

  const handleDescendClick = () => {
    const el = document.getElementById('dives');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="top" ref={heroRef} className="hero">
      {/* Layer 1: Visible typography (covered by ink) */}
      <div className="copy">
        <h1 ref={titleRef} className="title pre" aria-label="Dive the deep">
          <span ref={l1Ref} className="l1">
            DIVE THE
          </span>
          <span ref={l2Ref} className="l2">
            DEEP
          </span>
        </h1>
        <p ref={tagRef} className="tag">
          Most of the ocean floor has never been seen by <br />
          human eyes, and that is where we go.
        </p>
        <p ref={authorRef} className="author">
          Mara Lindqvist
        </p>
      </div>

      {/* Layer 2: WebGL2 metaball ink, starfield, and hidden reveal copy */}
      <canvas ref={canvasRef} id="ink" aria-hidden="true" />

      {/* Layer 3: Six engraved sea creatures & objects with intro + living buoyancy + pointer parallax */}
      <div ref={sceneRef} className="scene pre" aria-hidden="true">
        <div className="obj o-anchor">
          <div ref={pxAnchorRef} className="px-wrap">
            <div className="float-wrap float-anchor">
              <i />
            </div>
          </div>
        </div>

        <div ref={nautilusRef} className="obj o-nautilus">
          <div ref={pxNautilusRef} className="px-wrap">
            <div className="float-wrap float-nautilus">
              <i />
            </div>
          </div>
        </div>

        <div ref={subRef} className="obj o-sub">
          <div ref={pxSubRef} className="px-wrap">
            <div className="float-wrap float-sub">
              <i />
            </div>
          </div>
        </div>

        <div ref={anglerRef} className="obj o-angler">
          <div ref={pxAnglerRef} className="px-wrap">
            <div className="float-wrap float-angler">
              <i />
            </div>
          </div>
        </div>

        <div ref={jellyRef} className="obj o-jelly">
          <div ref={pxJellyRef} className="px-wrap">
            <div className="float-wrap float-jelly">
              <i />
            </div>
          </div>
        </div>

        <div ref={diverRef} className="obj o-diver">
          <div ref={pxDiverRef} className="px-wrap">
            <div className="float-wrap float-diver">
              <i />
            </div>
          </div>
        </div>
      </div>

      {/* Subtle animated dive-cue button at bottom of hero */}
      <motion.button
        type="button"
        onClick={handleDescendClick}
        className="hero-descend"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.6, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        aria-label="Scroll down to explore deep-sea dives"
      >
        <span className="hero-descend-label">DESCEND · MOVE CURSOR TO PAINT INK</span>
        <span className="hero-descend-line" aria-hidden="true">
          <span className="hero-descend-drop" />
        </span>
      </motion.button>
    </section>
  );
}
