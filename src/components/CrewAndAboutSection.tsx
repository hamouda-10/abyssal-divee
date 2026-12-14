import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowUp, Check } from 'lucide-react';
import { CREW_MEMBERS, CrewMember } from '../data/expeditionData';

function CrewEmblem({ kind }: { kind: CrewMember['emblem'] }) {
  switch (kind) {
    case 'compass':
      return (
        <svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
          <circle cx="28" cy="28" r="24" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="28" cy="28" r="17" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" />
          <path d="M28 8L32.5 28L28 48L23.5 28L28 8Z" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8 28L28 24L48 28L28 32L8 28Z" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="28" cy="28" r="3" fill="currentColor" />
        </svg>
      );
    case 'shell':
      return (
        <svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
          <path
            d="M30 30c-2 1.6-5 .2-5-2.6 0-4 4.6-5.8 8-3.7 4.7 3 4 10.3-.7 13-6.2 3.6-13.9-.7-14.7-7.7-1.1-8.5 6.4-15.1 14.8-14.4 10.3.8 16.2 11.5 13.3 21.1-3.5 11.5-17.5 16.2-27.8 10.4C7.8 40.8 4.4 29.4 9.2 19.6 13.3 11.1 22.1 5.9 31.4 5.7"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'helmet':
      return (
        <svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
          <circle cx="28" cy="27" r="18" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="28" cy="27" r="8" stroke="currentColor" strokeWidth="1.6" />
          <path d="M20 27H36M28 19V35" stroke="currentColor" strokeWidth="1.2" />
          <path d="M12 44C16 40 21 39 28 39C35 39 40 40 44 44" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="15" cy="27" r="2.2" fill="currentColor" />
          <circle cx="41" cy="27" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'sonar':
      return (
        <svg viewBox="0 0 56 56" fill="none" aria-hidden="true">
          <circle cx="28" cy="28" r="22" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="28" cy="28" r="14" stroke="currentColor" strokeWidth="1.4" strokeDasharray="4 4" />
          <circle cx="28" cy="28" r="6" stroke="currentColor" strokeWidth="1.6" />
          <path d="M28 28L45 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="40" cy="18" r="2.5" fill="currentColor" />
        </svg>
      );
  }
}

export function CrewSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 70,
    damping: 22,
  });

  const diverY = useTransform(smoothScroll, [0, 1], [-80, 90]);
  const diverRotate = useTransform(smoothScroll, [0, 1], [-5, 6]);
  const nautilusY = useTransform(smoothScroll, [0, 1], [60, -70]);

  return (
    <section id="crew" ref={sectionRef} className="section-sand crew-section">
      {/* Scroll-floating engraved diver & nautilus */}
      <motion.div
        className="crew-floating-diver"
        style={{ y: diverY, rotate: diverRotate }}
        aria-hidden="true"
      >
        <div className="float-wrap float-diver">
          <div className="sprite sprite-diver" />
        </div>
      </motion.div>

      <motion.div
        className="crew-floating-nautilus"
        style={{ y: nautilusY }}
        aria-hidden="true"
      >
        <div className="float-wrap float-nautilus">
          <div className="sprite sprite-nautilus" />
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
          <p className="section-kicker kicker-ink">04. Expedition Roster</p>
          <h2 className="display-heading heading-extruded">THE CREW</h2>
          <p className="section-lead lead-ink">
            Oceanographers, submersible pilots, and bathymetric illustrators
            working aboard RV Borealis across the deepest ocean trenches.
          </p>
        </motion.header>

        <div className="crew-grid">
          {CREW_MEMBERS.map((member, idx) => (
            <motion.article
              key={member.id}
              className="crew-card"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{
                duration: 0.6,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -5 }}
            >
              <div className="crew-card-top">
                <div className="crew-emblem">
                  <CrewEmblem kind={member.emblem} />
                </div>
                <div className="crew-stats tabular-nums">
                  <span>{member.maxDepth}</span>
                  <span aria-hidden="true">·</span>
                  <span>{member.hours}</span>
                </div>
              </div>

              <h3 className="crew-name">{member.name}</h3>
              <p className="crew-role">
                {member.role} · {member.station}
              </p>
              <p className="crew-bio">{member.bio}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AboutFooterSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Research Collaboration');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end end'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 75,
    damping: 24,
  });
  const anchorY = useTransform(smoothScroll, [0, 1], [50, 0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setMessage('');
    setSubmitted(false);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section id="about" ref={sectionRef} className="section-ink about-section">
      {/* Organic wave from sand into deep seafloor ink */}
      <div className="wave-top" aria-hidden="true">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path
            d="M0,56 C240,4 480,116 780,62 C1040,14 1260,96 1440,38 L1440,120 L0,120 Z"
            fill="#0B2238"
          />
        </svg>
      </div>

      <div className="ink-stars" aria-hidden="true" />
      <div className="bubbles-layer" aria-hidden="true">
        <span className="bubble b1" />
        <span className="bubble b3" />
        <span className="bubble b5" />
      </div>

      {/* Engraved anchor resting on the trench seafloor */}
      <motion.div
        className="about-seafloor-anchor"
        style={{ y: anchorY }}
        aria-hidden="true"
      >
        <div className="sprite sprite-anchor" />
      </motion.div>

      <div className="section-container">
        <div className="about-grid">
          <motion.div
            className="about-manifesto"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="section-kicker kicker-aqua">05. About Abyssal</p>
            <h2 className="display-heading heading-sand">
              CHARTING THE UNSEEN FLOOR
            </h2>
            <p className="about-lead">
              Founded by oceanographer Mara Lindqvist, ABYSSAL is an independent
              deep-sea expedition studio combining full-ocean-depth engineering
              with hand-engraved natural history documentation.
            </p>
            <p className="about-body">
              Every expedition publishes open bathymetric meshes, spectral
              bioluminescence recordings, and archival copperplate monographs so
              the last unexplored frontier on Earth remains visible to everyone.
            </p>

            <div className="about-stats">
              <div className="about-stat">
                <strong className="tabular-nums">14</strong>
                <span>Full-ocean descents completed</span>
              </div>
              <div className="about-stat">
                <strong className="tabular-nums">4,820 km²</strong>
                <span>Trench walls swath-mapped</span>
              </div>
              <div className="about-stat">
                <strong className="tabular-nums">10,912 m</strong>
                <span>Deepest human traverse</span>
              </div>
            </div>

            <p className="about-bases">
              Operating Stations · Tromsø · Reykjavik · Woods Hole
            </p>
          </motion.div>

          {/* Interactive Expedition Dispatch Request Form */}
          <motion.div
            className="dispatch-panel"
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="confirmed"
                  className="dispatch-confirmed"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="confirmed-seal">
                    <Check size={24} aria-hidden="true" />
                  </div>
                  <h3>Dispatch Logged</h3>
                  <p>
                    Thank you, {name}. Your inquiry regarding{' '}
                    <strong>{topic}</strong> has been queued for our shore desk
                    at Tromsø Station.
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="btn-outline-sand"
                  >
                    Send Another Message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit}
                  className="dispatch-form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <h3 className="dispatch-heading">Request Expedition Dossier</h3>
                  <p className="dispatch-sub">
                    Collaborate on upcoming 2027 trench deployments or request
                    high-resolution bathymetric archives.
                  </p>

                  <div className="field-group">
                    <label htmlFor="dispatch-name">Full Name</label>
                    <input
                      id="dispatch-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Dr. Linnea Holm"
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="dispatch-email">Email Address</label>
                    <input
                      id="dispatch-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="linnea@ocean-institute.org"
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="dispatch-topic">Inquiry Focus</label>
                    <select
                      id="dispatch-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                    >
                      <option value="Research Collaboration">
                        Research Collaboration
                      </option>
                      <option value="Specimen Monograph Archive">
                        Specimen Monograph Archive
                      </option>
                      <option value="Submersible & Sensor Charter">
                        Submersible &amp; Sensor Charter
                      </option>
                      <option value="Press & Exhibition">
                        Press &amp; Exhibition
                      </option>
                    </select>
                  </div>

                  <div className="field-group">
                    <label htmlFor="dispatch-msg">Expedition Notes</label>
                    <textarea
                      id="dispatch-msg"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your research coordinates, depth zone, or archive request..."
                    />
                  </div>

                  <button type="submit" className="btn-sand-primary">
                    Transmit Dispatch
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Footer */}
        <footer className="site-footer">
          <div className="footer-brand">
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
            <div>
              <span className="footer-wordmark">ABYSSAL</span>
              <p className="footer-copy">
                © 2026 Abyssal Expedition Studio · Mara Lindqvist
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="surface-btn"
          >
            <span>Surface to 0 m</span>
            <ArrowUp size={16} aria-hidden="true" />
          </button>
        </footer>
      </div>
    </section>
  );
}
