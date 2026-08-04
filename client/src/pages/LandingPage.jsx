import React, { useEffect, useRef, useCallback, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/landing.css";

/* ─── Brand SVG mark (shared between nav and footer) ─── */
function BrandMark({ gradientId = "brandGradient" }) {
  return (
    <svg className="lp-brand-mark" viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="4" y1="2" x2="28" y2="30">
          <stop stopColor="#ff6a39" />
          <stop offset="1" stopColor="#f5a623" />
        </linearGradient>
      </defs>
      <circle cx="8" cy="7" r="2.3" fill={`url(#${gradientId})`} />
      <circle cx="23.5" cy="14" r="2.3" fill={`url(#${gradientId})`} />
      <circle cx="9" cy="25" r="2.8" fill={`url(#${gradientId})`} />
      <path
        d="M8 9.5v12.4M10.7 23.4l10.6-7.6M10.3 15.8c4.6.4 7.2 2.4 8.5 5.8"
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ─── Check icon for trust badges ─── */
function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

export default function LandingPage() {
  const navRef = useRef(null);
  const menuToggleRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const [activeSplit, setActiveSplit] = useState("Push");

  /* ─── Scroll-based nav styling ─── */
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const updateNav = () => nav.classList.toggle("scrolled", window.scrollY > 16);
    updateNav();
    window.addEventListener("scroll", updateNav, { passive: true });
    return () => window.removeEventListener("scroll", updateNav);
  }, []);

  /* ─── Mobile menu toggle ─── */
  const toggleMenu = useCallback(() => {
    const menu = mobileMenuRef.current;
    const btn = menuToggleRef.current;
    if (!menu || !btn) return;
    const open = menu.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  }, []);

  const closeMenu = useCallback(() => {
    const menu = mobileMenuRef.current;
    const btn = menuToggleRef.current;
    if (!menu || !btn) return;
    menu.classList.remove("open");
    btn.setAttribute("aria-expanded", "false");
  }, []);

  /* ─── Close mobile menu on Escape ─── */
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") closeMenu(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [closeMenu]);

  /* ─── FAQ accordion (only one open at a time) ─── */
  useEffect(() => {
    const faqList = document.querySelector(".lp-faq-list");
    if (!faqList) return;
    const handleToggle = (e) => {
      const detail = e.target.closest("details");
      if (!detail || !detail.open) return;
      faqList.querySelectorAll("details").forEach((other) => {
        if (other !== detail) other.open = false;
      });
    };
    faqList.addEventListener("toggle", handleToggle, true);
    return () => faqList.removeEventListener("toggle", handleToggle, true);
  }, []);

  /* ─── Animated counter helper ─── */
  const animateCount = useCallback((el) => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = parseFloat(el.dataset.countTo);
    const suffix = el.dataset.countSuffix || "";
    if (reduceMotion || Number.isNaN(target)) {
      el.textContent = target.toLocaleString() + suffix;
      return;
    }
    const duration = 1300;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const value = Math.round(0 + (target - 0) * eased);
      el.textContent = value.toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, []);

  /* ─── Animate fills, rings, and counters within a root ─── */
  const animateFills = useCallback((root) => {
    root.querySelectorAll("[data-fill]").forEach((el) => {
      requestAnimationFrame(() => { el.style.width = el.dataset.fill + "%"; });
    });
    root.querySelectorAll(".lp-ring[data-val]").forEach((el) => {
      requestAnimationFrame(() => { el.style.setProperty("--val", el.dataset.val); });
    });
    root.querySelectorAll("[data-count-to]").forEach(animateCount);
  }, [animateCount]);

  /* ─── Typewriter effect ─── */
  const typewrite = useCallback((el) => {
    const full = el.dataset.typewriter;
    if (!full) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) { el.textContent = full; el.classList.add("done"); return; }
    let i = 0;
    el.textContent = "";
    const speed = 18;
    (function step() {
      el.textContent = full.slice(0, i);
      i++;
      if (i <= full.length) {
        setTimeout(step, speed);
      } else {
        el.classList.add("done");
      }
    })();
  }, []);

  /* ─── Reveal-on-scroll with animation triggers ─── */
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = document.querySelectorAll(".landing-page [data-reveal], .landing-page [data-reveal-group]");

    if (reduceMotion) {
      targets.forEach((el) => {
        el.classList.add("visible");
        animateFills(el);
        el.querySelectorAll("[data-typewriter]").forEach(typewrite);
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            animateFills(entry.target);
            entry.target.querySelectorAll("[data-typewriter]").forEach((el) => setTimeout(() => typewrite(el), 350));
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [animateFills, typewrite]);

  const splits = ["Push", "Pull", "Legs", "Upper", "Lower"];

  return (
    <div className="landing-page">
      <div className="lp-ambient"></div>

      {/* ───────── Navigation ───────── */}
      <header className="lp-nav" id="lp-nav" ref={navRef}>
        <div className="lp-wrap lp-nav-inner">
          <a className="lp-brand" href="#top" aria-label="FitTrackAI home">
            <BrandMark gradientId="brandGradient" />
            <span>FitTrack<small>AI</small></span>
          </a>

          <nav className="lp-nav-links" aria-label="Primary navigation">
            <a href="#platform">Platform</a>
            <a href="#trainer">AI Trainer</a>
            <a href="#ai-coach">AI Coach</a>
            <a href="#privacy">Privacy</a>
            <a href="#faq">FAQ</a>
          </nav>

          <div className="lp-nav-actions">
            <Link className="lp-text-link" to="/login">Sign in</Link>
            <Link className="lp-btn lp-btn-primary" to="/signup">Start free</Link>
            <button
              className="lp-menu-toggle"
              ref={menuToggleRef}
              onClick={toggleMenu}
              aria-label="Open navigation"
              aria-expanded="false"
              aria-controls="mobileMenu"
            >
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>

      {/* ───────── Mobile menu ───────── */}
      <div className="lp-mobile-menu" id="mobileMenu" ref={mobileMenuRef}>
        <a href="#platform" onClick={closeMenu}>Platform</a>
        <a href="#trainer" onClick={closeMenu}>AI Trainer</a>
        <a href="#ai-coach" onClick={closeMenu}>AI Coach</a>
        <a href="#privacy" onClick={closeMenu}>Privacy</a>
        <a href="#faq" onClick={closeMenu}>FAQ</a>
        <Link to="/login" onClick={closeMenu}>Sign in</Link>
        <Link className="lp-btn lp-btn-primary" to="/signup" onClick={closeMenu}>Start free</Link>
      </div>

      {/* ───────── Main content ───────── */}
      <main id="top">
        {/* Hero */}
        <section className="lp-hero">
          <div className="lp-wrap lp-hero-grid">
            <div data-reveal="">
              <div className="lp-hero-badge">
                <i></i>
                <span>AI Coach · AI Workout Plans · Vision Trainer · Voice Coaching · Smart Analytics</span>
              </div>
              <h1>The AI Fitness Coach That <span>Plans, Tracks, Watches, and Improves</span> Every Workout.</h1>
              <p className="lp-hero-copy">
                FitTrack AI combines intelligent workout planning, AI nutrition tracking, real-time posture analysis,
                voice coaching, personalized insights, progress analytics, and adaptive fitness recommendations into
                one seamless platform. Train smarter with an AI coach that learns from every workout.
              </p>
              <div className="lp-hero-actions">
                <Link className="lp-btn lp-btn-primary" to="/signup">Start tracking free</Link>
                <a className="lp-btn lp-btn-secondary" href="#ai-coach">See the AI coach</a>
              </div>
              <div className="lp-hero-trust">
                <span><CheckIcon /> AI-generated workout plans that adapt to you</span>
                <span><CheckIcon /> Vision Trainer with real-time voice coaching</span>
                <span><CheckIcon /> Insights that get smarter with every workout</span>
              </div>
            </div>

            {/* Product stage */}
            <div className="lp-product-stage" data-reveal="">
              <div className="lp-stage-glow"></div>
              <div className="lp-trainer-window">
                <div className="lp-camera-grid"></div>
                <div className="lp-trainer-top">
                  <span className="lp-live-label lp-mono"><i></i> TODAY · FITTRACK AI</span>
                  <span className="lp-session-timer lp-mono">DAILY OVERVIEW</span>
                </div>
                <div className="lp-metric lp-metric-rep"><small className="lp-mono">CALORIES</small><strong data-count-to="1840">0</strong></div>
                <div className="lp-metric lp-metric-form"><small className="lp-mono">BALANCE</small><strong data-count-to="-320">0</strong></div>
                <div className="lp-metric lp-angle-chip lp-mono">WEIGHT · 78.4 KG</div>
                <div className="lp-metric lp-coach-chip"><b>AI insight</b><span>Your workout consistency improved this week</span></div>

                <img src="/assets/hero-athlete-new.jpg" className="lp-hero-image" alt="Athlete performing a tracked squat" />
                <div className="lp-image-overlay"></div>

                <div className="lp-trainer-bottom">
                  <div className="lp-coach-status">
                    <i>♫</i>
                    <div><b>All trackers connected</b><span>Nutrition · Activity · Weight · Vision</span></div>
                  </div>
                  <div className="lp-progress" aria-label="Workout progress"><span data-fill="72"></span></div>
                </div>
              </div>

              <div className="lp-floating-card lp-float-save"><b><span className="ok">✓</span>Nutrition logged</b><span>Protein goal · 72% complete</span></div>
              <div className="lp-floating-card lp-float-insight"><b>Vision workout saved</b><span>24 reps · 92% form accuracy</span></div>
            </div>
          </div>
        </section>

        {/* Capability rail */}
        <section className="lp-cap-rail" aria-label="Product capabilities">
          <div className="lp-wrap lp-cap-grid">
            <div className="lp-cap"><strong>AI Nutrition</strong><span>smart calorie &amp; macro tracking with personalized recommendations</span></div>
            <div className="lp-cap"><strong>AI Workout Planner</strong><span>adaptive plans tailored to your goals, equipment, and progress</span></div>
            <div className="lp-cap"><strong>Vision Trainer</strong><span>real-time pose estimation, rep counting, and live voice coaching</span></div>
            <div className="lp-cap"><strong>AI Insights</strong><span>actionable recommendations from your complete fitness history</span></div>
          </div>
        </section>

        {/* Platform section */}
        <section className="lp-section" id="platform">
          <div className="lp-wrap lp-ecosystem">
            <div data-reveal="">
              <p className="lp-eyebrow">The FitTrackAI platform</p>
              <h2 className="lp-section-title">Intelligent Fitness Platform.</h2>
              <p className="lp-section-copy">Every workout, meal, body metric, and AI recommendation works together to create a fitness system that continuously adapts to your progress.</p>
              <div className="lp-ecosystem-list" data-reveal-group="">
                <div className="lp-ecosystem-item"><i></i><div><h3>AI Workout Generation</h3><p>Personalized workout plans generated using your goals, equipment, fitness level, and available training days.</p></div></div>
                <div className="lp-ecosystem-item"><i></i><div><h3>AI Nutrition Tracking</h3><p>Track meals, calories, and macros with intelligent insights and calorie balance analysis.</p></div></div>
                <div className="lp-ecosystem-item"><i></i><div><h3>Vision-Based Exercise Tracking</h3><p>Real-time pose estimation with rep counting, form correction, and automatic workout logging.</p></div></div>
                <div className="lp-ecosystem-item"><i></i><div><h3>AI Progress Intelligence</h3><p>Discover recovery trends, workout consistency, calorie balance, strength progression, and personalized recommendations.</p></div></div>
              </div>
            </div>

            <div className="lp-timeline-card" id="insights" data-reveal="" data-reveal-group="">
              <div className="lp-timeline-head"><h3>AI Activity Feed</h3><span>Tuesday, Jul 16</span></div>
              <div className="lp-event"><div className="lp-event-icon">◎</div><div><b>AI generated Push Day Workout</b><span>Split, sets, and progression ready</span></div><strong>06:45</strong></div>
              <div className="lp-event"><div className="lp-event-icon">⌁</div><div><b>Breakfast analyzed</b><span>Oats, fruit and milk · macros logged</span></div><strong>420 kcal</strong></div>
              <div className="lp-event"><div className="lp-event-icon">✓</div><div><b>Vision Trainer completed</b><span>24 reps · 92% form accuracy</span></div><strong>08:10</strong></div>
              <div className="lp-event"><div className="lp-event-icon">✦</div><div><b>Weekly Insight generated</b><span>Recovery and consistency reviewed</span></div><strong>+6%</strong></div>
              <div className="lp-event"><div className="lp-event-icon">◈</div><div><b>Goal Progress Updated</b><span>Monthly trend remains steady</span></div><strong>78.4 kg</strong></div>
              <div className="lp-event"><div className="lp-event-icon">✦</div><div><b>AI Coach Recommendation</b><span>Increase upper-body volume next week</span></div><strong>NEW</strong></div>
            </div>
          </div>
        </section>

        {/* Journey */}
        <section className="lp-section-sm">
          <div className="lp-wrap">
            <p className="lp-eyebrow" data-reveal="">How FitTrack AI works</p>
            <h2 className="lp-section-title" data-reveal="">From goal to adaptive plan in four steps.</h2>
            <div className="lp-journey" data-reveal="" data-reveal-group="">
              <article className="lp-journey-step"><small className="lp-mono">01 · GOAL</small><h3>Tell AI your goal</h3><p>Lose weight, gain muscle, body recomposition, or strength.</p></article>
              <article className="lp-journey-step"><small className="lp-mono">02 · PLAN</small><h3>AI builds your plan</h3><p>Workout split, exercises, nutrition, and weekly schedule.</p></article>
              <article className="lp-journey-step"><small className="lp-mono">03 · TRAIN</small><h3>Train with AI</h3><p>Vision Trainer, voice coaching, rep counter, and form analysis.</p></article>
              <article className="lp-journey-step"><small className="lp-mono">04 · ADAPT</small><h3>AI learns &amp; adapts</h3><p>Progress analysis, recovery, recommendations, and new plans.</p></article>
            </div>
          </div>
        </section>

        {/* Generator */}
        <section className="lp-section" id="generator">
          <div className="lp-wrap">
            <div data-reveal="">
              <p className="lp-eyebrow">The biggest capability in FitTrack-AI</p>
              <h2 className="lp-section-title">Build an Entire Workout Plan in Seconds.</h2>
              <p className="lp-section-copy">Answer a few questions and the AI generation engine returns a complete, structured training plan built around you—not a generic template.</p>
            </div>

            <div className="lp-generator-grid" data-reveal="" data-reveal-group="">
              <div className="lp-generator-cell"><span className="gc-icon">🎯</span><h3>Goal Selection</h3><ul><li>Lose Weight</li><li>Gain Muscle</li><li>Strength</li><li>Endurance</li></ul></div>
              <div className="lp-generator-cell"><span className="gc-icon">🏋</span><h3>Equipment</h3><ul><li>Gym</li><li>Home</li><li>Dumbbells</li><li>Bodyweight</li><li>Resistance Bands</li></ul></div>
              <div className="lp-generator-cell"><span className="gc-icon">📅</span><h3>Schedule</h3><ul><li>2–7 Days</li><li>Workout Duration</li><li>Experience Level</li></ul></div>
              <div className="lp-generator-cell highlight"><span className="gc-icon">🤖</span><h3>AI Generation Creates</h3><ul><li>Workout Split</li><li>Exercises, Sets &amp; Reps</li><li>Rest Time</li><li>Progression Strategy</li><li>Recovery Guidance</li></ul></div>
            </div>
          </div>
        </section>

        {/* AI Vision Trainer */}
        <section className="lp-section" id="trainer">
          <div className="lp-wrap">
            <div data-reveal="">
              <p className="lp-eyebrow">Built-in AI Vision coaching</p>
              <h2 className="lp-section-title">Your Personal AI Trainer.</h2>
              <p className="lp-section-copy">The Vision Trainer is not a separate product. It is part of the same fitness system—counting reps, checking movement, coaching by voice, and saving the result directly into your activity history.</p>
              <div className="lp-check-grid" data-reveal="" data-reveal-group="">
                <div className="lp-check-item"><i>✓</i>Real-time pose estimation</div>
                <div className="lp-check-item"><i>✓</i>Rep counting</div>
                <div className="lp-check-item"><i>✓</i>Form correction</div>
                <div className="lp-check-item"><i>✓</i>Voice coaching</div>
                <div className="lp-check-item"><i>✓</i>Exercise detection</div>
                <div className="lp-check-item"><i>✓</i>Joint angle analysis</div>
                <div className="lp-check-item"><i>✓</i>Session summary</div>
                <div className="lp-check-item"><i>✓</i>Calories burned</div>
                <div className="lp-check-item"><i>✓</i>Automatic logging</div>
              </div>
            </div>

            <div className="lp-showcase-grid">
              <div className="lp-showcase-copy" data-reveal="" data-reveal-group="">
                <article className="lp-feature-row"><span className="index lp-mono">01</span><div><h3>Counts complete reps</h3><p>Exercise-specific movement thresholds help distinguish full repetitions from incomplete movement.</p></div></article>
                <article className="lp-feature-row"><span className="index lp-mono">02</span><div><h3>Flags form issues live</h3><p>Joint positions and movement patterns are checked while you train, so feedback arrives when it matters.</p></div></article>
                <article className="lp-feature-row"><span className="index lp-mono">03</span><div><h3>Coaches without interrupting</h3><p>Voice cues, milestone callouts, and a clean heads-up display let you stay focused on the set.</p></div></article>
                <article className="lp-feature-row"><span className="index lp-mono">04</span><div><h3>Saves the workout automatically</h3><p>Reps, duration, calories, and form accuracy flow directly into your activity history and dashboard.</p></div></article>
              </div>

              <div className="lp-device-frame" data-reveal="">
                <div className="lp-device-screen">
                  <div className="lp-screen-head"><h3>Today's progress</h3><span className="lp-mono">UPDATED NOW</span></div>
                  <div className="lp-summary-grid">
                    <div className="lp-summary-card"><small className="lp-mono">WORKOUT SCORE</small><strong data-count-to="88" data-count-suffix="%">0%</strong><em>+6%</em></div>
                    <div className="lp-summary-card"><small className="lp-mono">RECOVERY</small><strong data-count-to="74" data-count-suffix="%">0%</strong><em>Stable</em></div>
                    <div className="lp-summary-card"><small className="lp-mono">CONSISTENCY</small><strong data-count-to="82" data-count-suffix="%">0%</strong><em>New best</em></div>
                  </div>
                  <div className="lp-chart" aria-label="Weekly workout activity chart">
                    <span style={{ height: "28%" }}></span>
                    <span style={{ height: "52%" }}></span>
                    <span style={{ height: "38%" }}></span>
                    <span style={{ height: "74%" }}></span>
                    <span style={{ height: "48%" }}></span>
                    <span style={{ height: "88%" }}></span>
                    <span style={{ height: "64%" }}></span>
                  </div>
                  <div className="lp-insight-card">
                    <div className="lp-insight-icon">↗</div>
                    <div><b>AI recommends increasing upper-body volume</b><p>Based on your recovery score and recent training consistency, next week's plan adds an extra push session.</p></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* AI Coach */}
        <section className="lp-section" id="ai-coach">
          <div className="lp-wrap">
            <div data-reveal="">
              <p className="lp-eyebrow">AI fitness intelligence</p>
              <h2 className="lp-section-title">An AI coach that plans, explains, and adapts.</h2>
              <p className="lp-section-copy">FitTrackAI doesn't just log your history—it reasons over it. A generation engine builds your workout split and progression, and an insight engine explains why your numbers are moving, not just that they moved.</p>
            </div>

            <div className="lp-ai-grid">
              <div className="lp-ai-copy" data-reveal="" data-reveal-group="">
                <article className="lp-feature-row"><span className="index lp-mono">01</span><div><h3>AI Workout Generator</h3><p>A complete plan—split, exercises, sets, reps, rest, tempo, and progression—built from your goal, experience, equipment, and available days.</p></div></article>
                <article className="lp-feature-row"><span className="index lp-mono">02</span><div><h3>Progress intelligence</h3><p>Instead of charts alone, FitTrackAI writes out the reason behind the trend—like a consistent deficit or a skipped leg day.</p></div></article>
                <article className="lp-feature-row"><span className="index lp-mono">03</span><div><h3>Recovery &amp; coach recommendations</h3><p>Weekly fatigue, training volume, and consistency are analyzed to suggest a recovery day, a protein bump, or a volume change.</p></div></article>
                <article className="lp-feature-row"><span className="index lp-mono">04</span><div><h3>Idempotent, production-ready generation</h3><p>Every AI request uses a client-generated ID, so retries, slow networks, or duplicate taps never create duplicate plans.</p></div></article>
              </div>

              <div className="lp-ai-panel" data-reveal="">
                <div className="lp-ai-panel-head">
                  <h3>Your generated split</h3>
                  <span className="lp-ai-tag"><i></i>AI generated</span>
                </div>
                <div className="lp-split-row">
                  {splits.map((s) => (
                    <span
                      key={s}
                      className={`lp-split-chip${activeSplit === s ? " active" : ""}`}
                      onClick={() => setActiveSplit(s)}
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <div className="lp-plan-row"><div><b>Incline Barbell Press</b><span>Chest · Progressive overload</span></div><span className="sets">4×8</span><span className="lp-mono" style={{ color: "var(--faint)", fontSize: "11px" }}>90s</span></div>
                <div className="lp-plan-row"><div><b>Overhead Press</b><span>Shoulders · Strength focus</span></div><span className="sets">3×10</span><span className="lp-mono" style={{ color: "var(--faint)", fontSize: "11px" }}>75s</span></div>
                <div className="lp-plan-row"><div><b>Cable Tricep Pushdown</b><span>Triceps · Hypertrophy</span></div><span className="sets">3×12</span><span className="lp-mono" style={{ color: "var(--faint)", fontSize: "11px" }}>60s</span></div>

                <div className="lp-why-card">
                  <b className="lp-mono">WHY THIS CHANGED</b>
                  <p data-typewriter="Your squat form improved 11% this month, so leg volume increased—chest stayed steady since consistency has been strong for 14 days straight.">
                    Your squat form improved 11% this month, so leg volume increased—chest stayed steady since consistency has been strong for 14 days straight.
                  </p>
                </div>

                <div className="lp-score-row">
                  <div className="lp-score-pill"><div className="lp-ring" data-val="82"><span>82%</span></div><small className="lp-mono">CONSISTENCY</small></div>
                  <div className="lp-score-pill"><div className="lp-ring" data-val="74"><span>74%</span></div><small className="lp-mono">RECOVERY</small></div>
                  <div className="lp-score-pill"><div className="lp-ring" data-val="91"><span>91%</span></div><small className="lp-mono">GOAL PROGRESS</small></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Insights Engine */}
        <section className="lp-section" id="insights-engine">
          <div className="lp-wrap">
            <div data-reveal="">
              <p className="lp-eyebrow">Getting smarter over time</p>
              <h2 className="lp-section-title">Every Workout Makes Your Coach Smarter.</h2>
              <p className="lp-section-copy">Each session adds another signal. The AI insight engine tracks these dimensions to keep your plan accurate and your progress explained.</p>
            </div>
            <div className="lp-insights-grid" data-reveal="" data-reveal-group="">
              <div className="lp-insight-tile"><i>◆</i><h3>Weekly Consistency</h3></div>
              <div className="lp-insight-tile"><i>▲</i><h3>Recovery Trend</h3></div>
              <div className="lp-insight-tile"><i>●</i><h3>Strength Progress</h3></div>
              <div className="lp-insight-tile"><i>■</i><h3>Calories Burned</h3></div>
              <div className="lp-insight-tile"><i>◈</i><h3>Macro Adherence</h3></div>
              <div className="lp-insight-tile"><i>◆</i><h3>Workout Balance</h3></div>
              <div className="lp-insight-tile"><i>▲</i><h3>Form Improvement</h3></div>
              <div className="lp-insight-tile"><i>●</i><h3>Goal Completion</h3></div>
            </div>
          </div>
        </section>

        {/* Comparison */}
        <section className="lp-section">
          <div className="lp-wrap">
            <div data-reveal="">
              <p className="lp-eyebrow">The difference is AI</p>
              <h2 className="lp-section-title">Why FitTrack AI Is Different.</h2>
            </div>
            <div className="lp-compare-table" data-reveal="">
              <div className="lp-compare-row head"><span className="lp-compare-cell">Traditional Apps</span><span className="lp-compare-cell">FitTrack AI</span></div>
              <div className="lp-compare-row"><div className="lp-compare-cell old">Manual logging</div><div className="lp-compare-cell new">AI-powered tracking</div></div>
              <div className="lp-compare-row"><div className="lp-compare-cell old">Static workout plans</div><div className="lp-compare-cell new">Adaptive AI-generated plans</div></div>
              <div className="lp-compare-row"><div className="lp-compare-cell old">No posture correction</div><div className="lp-compare-cell new">Vision-based form analysis</div></div>
              <div className="lp-compare-row"><div className="lp-compare-cell old">No coaching</div><div className="lp-compare-cell new">Real-time voice coaching</div></div>
              <div className="lp-compare-row"><div className="lp-compare-cell old">Basic charts</div><div className="lp-compare-cell new">Intelligent fitness insights</div></div>
              <div className="lp-compare-row"><div className="lp-compare-cell old">Generic recommendations</div><div className="lp-compare-cell new">Personalized AI suggestions</div></div>
            </div>
          </div>
        </section>

        {/* Privacy */}
        <section className="lp-section" id="privacy">
          <div className="lp-wrap lp-privacy-shell" data-reveal="">
            <div className="lp-privacy-grid">
              <div>
                <p className="lp-eyebrow">Privacy by design</p>
                <h2 className="lp-section-title">Your camera stays yours.</h2>
                <p className="lp-section-copy">Pose detection runs inside your browser. FitTrackAI analyzes movement locally and saves the workout summary—not your workout video.</p>
              </div>
              <div className="lp-flow" aria-label="Camera privacy flow">
                <div className="lp-flow-node"><div><b>1. Camera feed</b><span>Used only while your session is active</span></div><strong className="lp-mono">LOCAL</strong></div>
                <div className="lp-flow-arrow">↓</div>
                <div className="lp-flow-node"><div><b>2. Browser pose model</b><span>Body landmarks and movement states are processed</span></div><strong className="lp-mono">ON-DEVICE</strong></div>
                <div className="lp-flow-arrow">↓</div>
                <div className="lp-flow-node lp-no-upload"><div><b>3. Workout summary</b><span>Reps, form accuracy, calories and duration</span></div><strong className="lp-mono">SAVED</strong></div>
                <div className="lp-flow-node lp-no-upload"><div><b>Video upload</b><span>No workout video is recorded or transmitted</span></div><strong>NOT USED</strong></div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="lp-section" id="faq">
          <div className="lp-wrap lp-faq-layout">
            <div data-reveal="">
              <p className="lp-eyebrow">Common questions</p>
              <h2 className="lp-section-title">Before your first set.</h2>
              <p className="lp-section-copy">The essentials about camera access, supported exercises, and how FitTrackAI works.</p>
            </div>
            <div className="lp-faq-list" data-reveal="" data-reveal-group="">
              <details open>
                <summary>Does my workout video leave my device?<span>+</span></summary>
                <p>No. The camera feed is processed inside your browser for pose detection. Only the workout summary—such as repetitions, form accuracy, duration, and calories—is saved to your account.</p>
              </details>
              <details>
                <summary>Which exercises are supported?<span>+</span></summary>
                <p>FitTrackAI currently supports squats, push-ups, bicep curls, and lunges, each with exercise-specific movement and form checks.</p>
              </details>
              <details>
                <summary>What do I need to use the AI trainer?<span>+</span></summary>
                <p>A modern browser, a working camera, suitable lighting, and enough space for the relevant parts of your body to remain visible in the frame.</p>
              </details>
              <details>
                <summary>How accurate is the rep counter?<span>+</span></summary>
                <p>Rep counting uses exercise-specific joint-angle and movement thresholds rather than basic motion detection. Results still depend on camera position, visibility, lighting, and correct exercise setup.</p>
              </details>
              <details>
                <summary>How does the AI actually build my workout plan?<span>+</span></summary>
                <p>Your goal, experience level, available days, duration, equipment, and preferences are sent to an AI generation engine that returns a split, exercise selection, and progression scheme. If the AI service is unavailable, a deterministic rule-based engine still returns a safe plan, so you're never left without one.</p>
              </details>
              <details>
                <summary>What happens if I tap "generate" twice by accident?<span>+</span></summary>
                <p>Each AI request carries a client-generated request ID, so duplicate submissions, slow connections, or accidental double taps never create duplicate plans or sessions.</p>
              </details>
              <details>
                <summary>Is FitTrackAI free?<span>+</span></summary>
                <p>FitTrackAI is free during early access, including AI-generated workout plans, AI insights, and the Vision Trainer.</p>
              </details>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="lp-section-sm">
          <div className="lp-wrap lp-cta-shell" data-reveal="">
            <p className="lp-eyebrow">Start with the full picture</p>
            <h2>Meet the AI Coach That Evolves With You.</h2>
            <p>Generate personalized workout plans, track nutrition, analyze your form in real time, receive intelligent coaching, and discover insights that keep improving as you train. Everything you need—powered by AI.</p>
            <div className="lp-cta-actions">
              <Link className="lp-btn lp-btn-primary" to="/signup">Start Training with AI</Link>
              <Link className="lp-btn lp-btn-secondary" to="/login">Sign in</Link>
            </div>
          </div>
        </section>
      </main>

      {/* ───────── Footer ───────── */}
      <footer className="lp-footer">
        <div className="lp-wrap">
          <div className="lp-footer-grid">
            <div className="lp-footer-brand">
              <a className="lp-brand" href="#top">
                <BrandMark gradientId="footerGradient" />
                <span>FitTrack<small>AI</small></span>
              </a>
              <p>A complete fitness intelligence platform for nutrition, activity, weight, goals, AI-generated coaching, and progress insights.</p>
            </div>
            <div className="lp-footer-col"><h3>Product</h3><a href="#platform">Platform</a><a href="#trainer">AI Trainer</a><a href="#ai-coach">AI Coach</a><a href="#privacy">Privacy</a></div>
            <div className="lp-footer-col"><h3>Account</h3><Link to="/signup">Create account</Link><Link to="/login">Sign in</Link><Link to="/dashboard">Dashboard</Link></div>
            <div className="lp-footer-col"><h3>Legal</h3><a href="/privacy">Privacy policy</a><a href="/terms">Terms of use</a><a href="#faq">FAQ</a></div>
          </div>
          <div className="lp-footer-bottom"><span>© 2026 FitTrackAI. All rights reserved.</span><span>On-device pose processing. No workout video upload.</span></div>
        </div>
      </footer>
    </div>
  );
}
