import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { OCEAN_ZONES, RESEARCH_PAPERS } from '../data/expeditionData';

function getZoneForDepth(depth: number) {
  return (
    OCEAN_ZONES.find((z) => depth >= z.minM && depth <= z.maxM) ??
    OCEAN_ZONES[OCEAN_ZONES.length - 1]
  );
}

function getTempAtDepth(depth: number): string {
  if (depth <= 200) {
    const t = 23 - (depth / 200) * 9;
    return `${t.toFixed(1)} °C`;
  }
  if (depth <= 1000) {
    const t = 14 - ((depth - 200) / 800) * 10;
    return `${t.toFixed(1)} °C`;
  }
  if (depth <= 4000) {
    const t = 4 - ((depth - 1000) / 3000) * 2.2;
    return `${t.toFixed(1)} °C`;
  }
  const t = 1.8 - ((depth - 4000) / 7000) * 0.6;
  return `${t.toFixed(1)} °C`;
}

function getSunlightAtDepth(depth: number): string {
  if (depth <= 10) return '100%';
  if (depth <= 200) {
    const pct = Math.max(1, Math.round(100 * Math.exp(-depth / 44)));
    return `${pct}%`;
  }
  if (depth <= 1000) {
    const pct = (Math.exp(-(depth - 200) / 140)).toFixed(3);
    return `${pct}%`;
  }
  return '0.000%';
}

export function ResearchSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [depth, setDepth] = useState<number>(6400);

  const activeZone = getZoneForDepth(depth);
  const pressureAtm = Math.round(1 + depth / 10.07);
  const depthPct = (depth / 11000) * 100;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 70,
    damping: 22,
  });
  const jellyParallaxY = useTransform(smoothScroll, [0, 1], [-55, 65]);
  const anglerParallaxX = useTransform(smoothScroll, [0, 1], [45, -45]);

  return (
    <section
      id="research"
      ref={sectionRef}
      className="section-ink research-section"
    >
      {/* Organic wave from sand into starry ink */}
      <div className="wave-top" aria-hidden="true">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path
            d="M0,36 C280,108 560,12 860,72 C1140,124 1320,34 1440,54 L1440,120 L0,120 Z"
            fill="#0B2238"
          />
        </svg>
      </div>

      <div className="ink-stars" aria-hidden="true" />
      <div className="bubbles-layer" aria-hidden="true">
        <span className="bubble b2" />
        <span className="bubble b4" />
        <span className="bubble b5" />
      </div>

      {/* Scroll-drifting jellyfish accent */}
      <motion.div
        className="research-floating-jelly"
        style={{ y: jellyParallaxY }}
        aria-hidden="true"
      >
        <div className="float-wrap float-jelly">
          <div className="sprite sprite-jelly" />
        </div>
      </motion.div>

      <div className="section-container">
        <motion.header
          className="section-head"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="section-kicker kicker-aqua">03. Bathymetric Science</p>
          <h2 className="display-heading heading-sand">
            BELOW SIX KILOMETRES
          </h2>
          <p className="section-lead lead-sand">
            Pilot the submersible down the water column to inspect how
            hydrostatic pressure, temperature, and light transform from sunlit
            surface waters into the hadal trenches.
          </p>
        </motion.header>

        {/* Interactive Ocean Column Explorer */}
        <div className="column-explorer">
          {/* Left: Interactive depth visual shaft */}
          <div className="column-shaft">
            <div className="column-zones-scale" aria-hidden="true">
              {OCEAN_ZONES.map((z) => {
                const topPct = (z.minM / 11000) * 100;
                const heightPct = ((z.maxM - z.minM) / 11000) * 100;
                const isCurrent = z.id === activeZone.id;
                return (
                  <div
                    key={z.id}
                    className={`shaft-band ${isCurrent ? 'is-current' : ''}`}
                    style={{ top: `${topPct}%`, height: `${heightPct}%` }}
                  >
                    <span className="shaft-band-label">{z.name}</span>
                    <span className="shaft-band-depth tabular-nums">
                      {z.minM.toLocaleString('en-US')} m
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Ambient engraved anglerfish patrolling the bathypelagic band */}
            <motion.div
              className="shaft-angler"
              style={{ x: anglerParallaxX }}
              aria-hidden="true"
            >
              <div className="float-wrap float-angler">
                <div className="sprite sprite-angler" />
              </div>
            </motion.div>

            {/* Live spring-animated submersible descending to selected depth */}
            <motion.div
              className="shaft-sub-vessel"
              animate={{ top: `${Math.min(88, Math.max(4, depthPct * 0.88))}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              aria-hidden="true"
            >
              <div className="sub-beam" />
              <div className="float-wrap float-sub">
                <div className="sprite sprite-sub" />
              </div>
            </motion.div>

            {/* Interactive vertical ruler indicator */}
            <motion.div
              className="shaft-depth-line"
              animate={{ top: `${depthPct}%` }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
              aria-hidden="true"
            >
              <span className="shaft-depth-tag tabular-nums">
                {depth.toLocaleString('en-US')} m
              </span>
            </motion.div>
          </div>

          {/* Right: Controls + real-time telemetry readouts + zone monograph */}
          <div className="column-controls">
            <div className="slider-box">
              <div className="slider-top">
                <label htmlFor="depth-slider" className="slider-label">
                  TARGET DEPTH
                </label>
                <span className="slider-value tabular-nums">
                  {depth.toLocaleString('en-US')} m
                </span>
              </div>
              <input
                id="depth-slider"
                type="range"
                min={0}
                max={10935}
                step={25}
                value={depth}
                onChange={(e) => setDepth(Number(e.target.value))}
                className="depth-range-input"
              />
              <div className="zone-quick-buttons">
                {OCEAN_ZONES.map((z) => {
                  const mid = Math.round((z.minM + z.maxM) / 2);
                  const active = activeZone.id === z.id;
                  return (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => setDepth(z.id === 'hadal' ? 8200 : mid)}
                      className={`zone-btn ${active ? 'is-active' : ''}`}
                    >
                      {z.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="column-readouts">
              <div className="readout-item">
                <span className="readout-key">HYDROSTATIC PRESSURE</span>
                <strong className="readout-val tabular-nums">
                  {pressureAtm.toLocaleString('en-US')} atm
                </strong>
              </div>
              <div className="readout-item">
                <span className="readout-key">WATER TEMPERATURE</span>
                <strong className="readout-val tabular-nums">
                  {getTempAtDepth(depth)}
                </strong>
              </div>
              <div className="readout-item">
                <span className="readout-key">SOLAR IRRADIANCE</span>
                <strong className="readout-val tabular-nums">
                  {getSunlightAtDepth(depth)}
                </strong>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeZone.id}
                className="zone-detail-card"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="zone-detail-kicker">
                  {activeZone.greek} · {activeZone.minM.toLocaleString('en-US')}–
                  {activeZone.maxM.toLocaleString('en-US')} m
                </p>
                <h3 className="zone-detail-title">{activeZone.name}</h3>
                <p className="zone-detail-summary">{activeZone.summary}</p>
                <p className="zone-detail-fauna">
                  <span>Characteristic Life:</span> {activeZone.inhabitants}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Research Monographs */}
        <div className="papers-grid">
          {RESEARCH_PAPERS.map((paper, idx) => (
            <motion.article
              key={paper.num}
              className="paper-card"
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.6,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <div className="paper-top">
                <span className="paper-num">{paper.num}.</span>
                <span className="paper-disc">
                  {paper.discipline} · {paper.year}
                </span>
              </div>
              <h3 className="paper-title">{paper.title}</h3>
              <p className="paper-abstract">{paper.abstract}</p>
              <p className="paper-metric tabular-nums">{paper.metric}</p>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Organic wave transitioning back to warm sand */}
      <div className="wave-bottom" aria-hidden="true">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path
            d="M0,58 C240,12 520,104 820,44 C1120,-8 1310,74 1440,42 L1440,120 L0,120 Z"
            fill="#E8E5D9"
          />
        </svg>
      </div>
    </section>
  );
}
