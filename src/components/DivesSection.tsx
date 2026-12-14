import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { Compass, Clock, Gauge, Thermometer } from 'lucide-react';
import { DIVE_MISSIONS, DiveMission } from '../data/expeditionData';

function BathymetryChart({ mission }: { mission: DiveMission }) {
  const W = 520;
  const H = 190;
  const padX = 18;
  const padTop = 20;
  const padBottom = 26;
  const innerW = W - padX * 2;
  const innerH = H - padTop - padBottom;

  const pts = mission.profile.map((d, i) => {
    const x = padX + (i / (mission.profile.length - 1)) * innerW;
    const y = padTop + d * innerH;
    return [x, y] as const;
  });

  const linePath = pts
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L${(padX + innerW).toFixed(1)},${padTop} L${padX},${padTop} Z`;

  // Deepest point marker
  let maxIdx = 0;
  for (let i = 1; i < mission.profile.length; i++) {
    if (mission.profile[i] > mission.profile[maxIdx]) maxIdx = i;
  }
  const [deepX, deepY] = pts[maxIdx];

  return (
    <div className="bathy-chart">
      <div className="bathy-header">
        <span>SONAR DESCENT PROFILE</span>
        <span className="tabular-nums">
          MAX {mission.maxDepthM.toLocaleString('en-US')} M
        </span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="bathy-svg"
        role="img"
        aria-label={`Depth descent curve for ${mission.name} reaching ${mission.maxDepthM} metres`}
      >
        {/* Horizontal depth gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const y = padTop + frac * innerH;
          const m = Math.round(frac * 11000);
          return (
            <g key={frac}>
              <line
                x1={padX}
                y1={y}
                x2={W - padX}
                y2={y}
                stroke="rgba(184, 224, 236, 0.14)"
                strokeDasharray="3 5"
              />
              <text
                x={W - padX}
                y={y - 4}
                textAnchor="end"
                fill="rgba(232, 229, 217, 0.48)"
                fontSize="9.5"
                fontFamily="Fira Mono, monospace"
              >
                {m.toLocaleString('en-US')}m
              </text>
            </g>
          );
        })}

        {/* Shaded water column fill */}
        <motion.path
          key={`area-${mission.id}`}
          d={areaPath}
          fill="url(#bathyGrad)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        />

        {/* Animated trajectory line */}
        <motion.path
          key={`line-${mission.id}`}
          d={linePath}
          fill="none"
          stroke="#B8E0EC"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0.3 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
        />

        {/* Sonar ping rings at deepest point */}
        <motion.circle
          key={`ping-${mission.id}`}
          cx={deepX}
          cy={deepY}
          r="5"
          fill="none"
          stroke="#B8E0EC"
          strokeWidth="1.4"
          initial={{ r: 5, opacity: 0.9 }}
          animate={{ r: [5, 22], opacity: [0.85, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
        />
        <circle cx={deepX} cy={deepY} r="4.5" fill="#E8E5D9" stroke="#0B2238" strokeWidth="1.5" />

        <defs>
          <linearGradient id="bathyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B8E0EC" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#B8E0EC" stopOpacity="0.22" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export function DivesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<string>(DIVE_MISSIONS[0].id);

  const selected =
    DIVE_MISSIONS.find((m) => m.id === selectedId) ?? DIVE_MISSIONS[0];

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 75,
    damping: 22,
  });

  // Scroll-gliding submarine cruising across the dark starry ink
  const subX = useTransform(smoothProgress, [0, 1], [-120, 150]);
  const subY = useTransform(smoothProgress, [0, 1], [-30, 70]);
  const subRotate = useTransform(smoothProgress, [0, 0.5, 1], [-4, 2, -2]);

  return (
    <section id="dives" ref={sectionRef} className="section-ink dives-section">
      {/* Organic liquid-ink wave divider from sand hero into starry ink */}
      <div className="wave-top" aria-hidden="true">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path
            d="M0,48 C210,115 410,0 680,58 C950,116 1180,22 1440,68 L1440,120 L0,120 Z"
            fill="#0B2238"
          />
        </svg>
      </div>

      {/* Ambient twinkling star layer + drifting bubbles */}
      <div className="ink-stars" aria-hidden="true" />
      <div className="bubbles-layer" aria-hidden="true">
        <span className="bubble b1" />
        <span className="bubble b2" />
        <span className="bubble b3" />
        <span className="bubble b4" />
        <span className="bubble b5" />
      </div>

      {/* Scroll-driven gliding engraved submarine */}
      <motion.div
        className="dives-floating-sub"
        style={{ x: subX, y: subY, rotate: subRotate }}
        aria-hidden="true"
      >
        <div className="float-wrap float-sub">
          <div className="sprite sprite-sub" />
        </div>
      </motion.div>

      <div className="section-container">
        <motion.header
          className="section-head"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="section-kicker kicker-aqua">01. Expedition Ledger</p>
          <h2 className="display-heading heading-sand">
            FIVE DESCENTS INTO DARKNESS
          </h2>
          <p className="section-lead lead-sand">
            Select a completed trench deployment to inspect its sonar descent
            profile, hydrostatic pressure envelope, and biological observations
            from the ocean floor.
          </p>
        </motion.header>

        <div className="dives-grid">
          {/* Left: Interactive mission list */}
          <div className="dives-list" role="tablist" aria-label="Expedition dives">
            {DIVE_MISSIONS.map((mission, idx) => {
              const isSelected = mission.id === selected.id;
              return (
                <motion.button
                  key={mission.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(mission.id)}
                  className={`dive-row ${isSelected ? 'is-selected' : ''}`}
                  initial={{ opacity: 0, x: -24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="activeDiveHighlight"
                      className="dive-row-bg"
                      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                    />
                  )}
                  <div className="dive-row-inner">
                    <div className="dive-row-top">
                      <span className="dive-code">{mission.code}</span>
                      <span className="dive-depth tabular-nums">
                        {mission.maxDepthM.toLocaleString('en-US')} m
                      </span>
                    </div>
                    <h3 className="dive-name">{mission.name}</h3>
                    <p className="dive-meta">
                      {mission.region} · {mission.date}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Right: Animated expedition dossier + live bathymetry chart */}
          <div className="dives-dossier-wrap">
            <AnimatePresence mode="wait">
              <motion.article
                key={selected.id}
                className="dive-dossier"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="dossier-top">
                  <div>
                    <p className="dossier-code">
                      {selected.code} · {selected.vessel} · {selected.date}
                    </p>
                    <h3 className="dossier-title">{selected.name}</h3>
                  </div>
                  <div className="dossier-coords">
                    <Compass size={15} aria-hidden="true" />
                    <span>{selected.coordinates}</span>
                  </div>
                </div>

                <BathymetryChart mission={selected} />

                <div className="dossier-metrics">
                  <div className="metric-cell">
                    <span className="metric-label">
                      <Gauge size={14} aria-hidden="true" /> Pressure
                    </span>
                    <strong className="metric-val tabular-nums">
                      {selected.pressureAtm.toLocaleString('en-US')} atm
                    </strong>
                  </div>
                  <div className="metric-cell">
                    <span className="metric-label">
                      <Thermometer size={14} aria-hidden="true" /> Bottom Temp
                    </span>
                    <strong className="metric-val tabular-nums">
                      {selected.tempC}
                    </strong>
                  </div>
                  <div className="metric-cell">
                    <span className="metric-label">
                      <Clock size={14} aria-hidden="true" /> Duration
                    </span>
                    <strong className="metric-val tabular-nums">
                      {selected.duration}
                    </strong>
                  </div>
                </div>

                <div className="dossier-notes">
                  <p className="dossier-summary">{selected.summary}</p>
                  <div className="dossier-finding">
                    <span className="finding-label">PRIMARY OBSERVATION</span>
                    <p>{selected.finding}</p>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Organic wave transitioning back to warm sand paper */}
      <div className="wave-bottom" aria-hidden="true">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path
            d="M0,62 C260,8 520,112 810,54 C1070,4 1280,88 1440,36 L1440,120 L0,120 Z"
            fill="#E8E5D9"
          />
        </svg>
      </div>
    </section>
  );
}
