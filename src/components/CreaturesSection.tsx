import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import {
  SPECIMEN_PLATES,
  SpecimenCategory,
  SpecimenPlate,
} from '../data/expeditionData';

const FILTERS: Array<{ id: SpecimenCategory; label: string }> = [
  { id: 'all', label: 'All Plates' },
  { id: 'fauna', label: 'Deep Fauna' },
  { id: 'vessels', label: 'Vessels & Relics' },
];

export function CreaturesSection() {
  const [filter, setFilter] = useState<SpecimenCategory>('all');
  const [activePlate, setActivePlate] = useState<SpecimenPlate | null>(null);

  const visiblePlates =
    filter === 'all'
      ? SPECIMEN_PLATES
      : SPECIMEN_PLATES.filter((p) => p.category === filter);

  // Close monograph lightbox on Escape
  useEffect(() => {
    if (!activePlate) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePlate(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePlate]);

  return (
    <section id="creatures" className="section-sand creatures-section">
      <div className="section-container">
        <div className="creatures-head-row">
          <motion.header
            className="section-head"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="section-kicker kicker-ink">02. Naturalist Field Plates</p>
            <h2 className="display-heading heading-extruded">
              HADAL SPECIMENS
            </h2>
            <p className="section-lead lead-ink">
              Six engraved plates cataloging organisms and expedition hardware
              encountered between the twilight shelf and the trench floor. Select
              any plate to examine full pressure and bioluminescence notes.
            </p>
          </motion.header>

          {/* Interactive category filter */}
          <div className="filter-bar" role="group" aria-label="Filter specimen plates">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`filter-btn ${active ? 'is-active' : ''}`}
                >
                  {active && (
                    <motion.span
                      layoutId="specimenFilterBg"
                      className="filter-btn-bg"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="filter-btn-label">{f.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div layout className="plates-grid">
          <AnimatePresence mode="popLayout">
            {visiblePlates.map((plate, idx) => (
              <motion.button
                key={plate.id}
                layout
                type="button"
                onClick={() => setActivePlate(plate)}
                className="plate-card"
                data-cursor="expand"
                initial={{ opacity: 0, y: 32, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -6 }}
              >
                <div className="plate-stage">
                  {/* Starry navy ink wash blooms softly behind the creature on hover */}
                  <div className="plate-ink-wash" aria-hidden="true" />
                  <div className={`plate-artwork float-plate-${plate.id}`}>
                    <div className={`sprite sprite-${plate.id}`} />
                  </div>
                </div>

                <div className="plate-body">
                  <div className="plate-meta-row">
                    <span>{plate.plateNo}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{plate.depthRange}</span>
                  </div>
                  <div className="plate-title-row">
                    <div>
                      <h3 className="plate-name">{plate.name}</h3>
                      <p className="plate-latin">{plate.latin}</p>
                    </div>
                    <span className="plate-arrow" aria-hidden="true">
                      <ArrowUpRight size={18} />
                    </span>
                  </div>
                  <p className="plate-summary">{plate.summary}</p>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Specimen Monograph Lightbox */}
      <AnimatePresence>
        {activePlate && (
          <motion.div
            className="monograph-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setActivePlate(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${activePlate.name} specimen monograph`}
          >
            <motion.div
              className="monograph-modal"
              initial={{ opacity: 0, y: 28, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.96 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="monograph-close"
                onClick={() => setActivePlate(null)}
                aria-label="Close specimen monograph"
              >
                <X size={20} />
              </button>

              <div className="monograph-visual">
                <div className="ink-stars" aria-hidden="true" />
                <div className={`monograph-sprite-wrap float-plate-${activePlate.id}`}>
                  <div className={`sprite sprite-${activePlate.id}`} />
                </div>
                <div className="monograph-depth-bar">
                  <div className="monograph-depth-labels">
                    <span>0 m</span>
                    <span className="tabular-nums">{activePlate.depthRange}</span>
                    <span>11,000 m</span>
                  </div>
                  <div className="monograph-depth-track">
                    <motion.div
                      className="monograph-depth-range"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        left: `${activePlate.depthPercent[0]}%`,
                        width: `${Math.max(
                          6,
                          activePlate.depthPercent[1] - activePlate.depthPercent[0],
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="monograph-copy">
                <p className="monograph-kicker">
                  {activePlate.plateNo} · {activePlate.bioluminescence}
                </p>
                <h3 className="monograph-title">{activePlate.name}</h3>
                <p className="monograph-latin">{activePlate.latin}</p>

                <p className="monograph-lead">{activePlate.summary}</p>

                <div className="monograph-block">
                  <h4>Field Observation</h4>
                  <p>{activePlate.fieldNote}</p>
                </div>

                <div className="monograph-block">
                  <h4>Pressure & Optical Adaptation</h4>
                  <p>{activePlate.adaptation}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
