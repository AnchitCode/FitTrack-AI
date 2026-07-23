import React, { useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getToken } from "../services/api";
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
  const navigate = useNavigate();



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

  /* ─── Reveal-on-scroll ─── */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.querySelectorAll(".landing-page [data-reveal]").forEach((el) => el.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll(".landing-page [data-reveal]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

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
            <a href="#insights">Insights</a>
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
        <a href="#insights" onClick={closeMenu}>Insights</a>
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
                <span>Nutrition · Activity · Weight · AI coaching · Insights</span>
              </div>
              <h1>Your whole fitness journey. <span>Finally connected.</span></h1>
              <p className="lp-hero-copy">
                FitTrackAI brings nutrition, workouts, weight, goals, and progress into one intelligent
                dashboard—then adds real-time AI form coaching when you want guidance during a workout.
              </p>
              <div className="lp-hero-actions">
                <Link className="lp-btn lp-btn-primary" to="/signup">Start tracking free</Link>
                <a className="lp-btn lp-btn-secondary" href="#platform">Explore the platform</a>
              </div>
              <div className="lp-hero-trust">
                <span><CheckIcon /> Nutrition, activity and weight together</span>
                <span><CheckIcon /> AI insights from your real data</span>
                <span><CheckIcon /> Vision coaching when you need it</span>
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
                <div className="lp-metric lp-metric-rep"><small className="lp-mono">CALORIES</small><strong>1,840</strong></div>
                <div className="lp-metric lp-metric-form"><small className="lp-mono">BALANCE</small><strong>−320</strong></div>
                <div className="lp-metric lp-angle-chip lp-mono">WEIGHT · 78.4 KG</div>
                <div className="lp-metric lp-coach-chip"><b>AI insight</b><span>Your workout consistency improved this week</span></div>

                <svg className="lp-person" viewBox="0 0 320 430" aria-label="Illustration of a person performing a tracked squat">
                  <ellipse className="body" cx="160" cy="220" rx="102" ry="170" />
                  <line className="bone" x1="160" y1="88" x2="160" y2="176" />
                  <line className="bone" x1="160" y1="120" x2="97" y2="184" />
                  <line className="bone" x1="160" y1="120" x2="229" y2="183" />
                  <line className="bone" x1="160" y1="176" x2="112" y2="267" />
                  <line className="bone good" x1="112" y1="267" x2="76" y2="357" />
                  <line className="bone" x1="160" y1="176" x2="214" y2="266" />
                  <line className="bone good" x1="214" y1="266" x2="252" y2="356" />
                  <circle className="joint" cx="160" cy="67" r="24" />
                  <circle className="joint" cx="160" cy="120" r="5" />
                  <circle className="joint" cx="97" cy="184" r="5" />
                  <circle className="joint" cx="229" cy="183" r="5" />
                  <circle className="joint" cx="160" cy="176" r="5" />
                  <circle className="joint good" cx="112" cy="267" r="6" />
                  <circle className="joint good" cx="214" cy="266" r="6" />
                  <circle className="joint good" cx="76" cy="357" r="6" />
                  <circle className="joint good" cx="252" cy="356" r="6" />
                </svg>

                <div className="lp-trainer-bottom">
                  <div className="lp-coach-status">
                    <i>♫</i>
                    <div><b>All trackers connected</b><span>Nutrition · Activity · Weight · Vision</span></div>
                  </div>
                  <div className="lp-progress" aria-label="Workout progress"><span></span></div>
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
            <div className="lp-cap"><strong>Nutrition</strong><span>calories and macros in one place</span></div>
            <div className="lp-cap"><strong>Activity</strong><span>manual and AI workouts together</span></div>
            <div className="lp-cap"><strong>Weight</strong><span>goals and long-term trends</span></div>
            <div className="lp-cap"><strong>Insights</strong><span>clear guidance from connected data</span></div>
          </div>
        </section>

        {/* Platform section */}
        <section className="lp-section" id="platform">
          <div className="lp-wrap lp-ecosystem">
            <div data-reveal="">
              <p className="lp-eyebrow">The FitTrackAI platform</p>
              <h2 className="lp-section-title">Everything affecting your progress, in one clear picture.</h2>
              <p className="lp-section-copy">Nutrition, activity, weight, goals, and AI-generated insights work together so you can understand what is changing—and why.</p>
              <div className="lp-ecosystem-list">
                <div className="lp-ecosystem-item"><i></i><div><h3>Food and calorie tracking</h3><p>Log meals and macros without doing the calculations yourself.</p></div></div>
                <div className="lp-ecosystem-item"><i></i><div><h3>Activity history</h3><p>Manual workouts and AI Vision sessions appear in one clear timeline.</p></div></div>
                <div className="lp-ecosystem-item"><i></i><div><h3>Weight and goals</h3><p>Understand changes over time instead of reacting to a single number.</p></div></div>
                <div className="lp-ecosystem-item"><i></i><div><h3>Actionable insights</h3><p>Turn consistency, calorie balance, and Vision performance into useful trends.</p></div></div>
              </div>
            </div>

            <div className="lp-timeline-card" id="insights" data-reveal="">
              <div className="lp-timeline-head"><h3>Today's timeline</h3><span>Tuesday, Jul 16</span></div>
              <div className="lp-event"><div className="lp-event-icon">◎</div><div><b>AI squat session</b><span>24 reps · 92% form accuracy</span></div><strong>08:10</strong></div>
              <div className="lp-event"><div className="lp-event-icon">⌁</div><div><b>Breakfast logged</b><span>Oats, fruit and milk</span></div><strong>420 kcal</strong></div>
              <div className="lp-event"><div className="lp-event-icon">↘</div><div><b>Weight updated</b><span>Monthly trend remains steady</span></div><strong>78.4 kg</strong></div>
              <div className="lp-event"><div className="lp-event-icon">✦</div><div><b>Vision insight</b><span>Squat form improved from last week</span></div><strong>+6%</strong></div>
            </div>
          </div>
        </section>

        {/* Journey */}
        <section className="lp-section-sm">
          <div className="lp-wrap">
            <p className="lp-eyebrow" data-reveal="">From daily tracking to better decisions</p>
            <h2 className="lp-section-title" data-reveal="">Every log adds context to the next decision.</h2>
            <div className="lp-journey" data-reveal="">
              <article className="lp-journey-step"><small className="lp-mono">01 · TRAIN</small><h3>Track your day</h3><p>Log meals, activity, weight, or an AI-guided workout.</p></article>
              <article className="lp-journey-step"><small className="lp-mono">02 · COACH</small><h3>Connect the data</h3><p>FitTrackAI brings every signal into one timeline.</p></article>
              <article className="lp-journey-step"><small className="lp-mono">03 · SAVE</small><h3>Understand the pattern</h3><p>Insights highlight consistency, calorie balance, and progress.</p></article>
              <article className="lp-journey-step"><small className="lp-mono">04 · IMPROVE</small><h3>Adjust with clarity</h3><p>Use the full picture to decide what to do next.</p></article>
            </div>
          </div>
        </section>

        {/* AI Vision trainer */}
        <section className="lp-section" id="trainer">
          <div className="lp-wrap">
            <div data-reveal="">
              <p className="lp-eyebrow">Built-in AI Vision coaching</p>
              <h2 className="lp-section-title">When you need live guidance, FitTrackAI can watch the set too.</h2>
              <p className="lp-section-copy">The Vision Trainer is not a separate product. It is part of the same fitness system—counting reps, checking movement, coaching by voice, and saving the result directly into your activity history.</p>
            </div>

            <div className="lp-showcase-grid">
              <div className="lp-showcase-copy" data-reveal="">
                <article className="lp-feature-row"><span className="index lp-mono">01</span><div><h3>Counts complete reps</h3><p>Exercise-specific movement thresholds help distinguish full repetitions from incomplete movement.</p></div></article>
                <article className="lp-feature-row"><span className="index lp-mono">02</span><div><h3>Flags form issues live</h3><p>Joint positions and movement patterns are checked while you train, so feedback arrives when it matters.</p></div></article>
                <article className="lp-feature-row"><span className="index lp-mono">03</span><div><h3>Coaches without interrupting</h3><p>Voice cues, milestone callouts, and a clean heads-up display let you stay focused on the set.</p></div></article>
                <article className="lp-feature-row"><span className="index lp-mono">04</span><div><h3>Saves the workout automatically</h3><p>Reps, duration, calories, and form accuracy flow directly into your activity history and dashboard.</p></div></article>
              </div>

              <div className="lp-device-frame" data-reveal="">
                <div className="lp-device-screen">
                  <div className="lp-screen-head"><h3>Today's progress</h3><span className="lp-mono">UPDATED NOW</span></div>
                  <div className="lp-summary-grid">
                    <div className="lp-summary-card"><small className="lp-mono">SESSIONS</small><strong>5</strong><em>+2 this week</em></div>
                    <div className="lp-summary-card"><small className="lp-mono">AI REPS</small><strong>184</strong><em>New best</em></div>
                    <div className="lp-summary-card"><small className="lp-mono">FORM</small><strong>88%</strong><em>+6%</em></div>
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
                    <div><b>Your squat consistency is improving</b><p>You completed three squat sessions this week and maintained stronger form across the final sets.</p></div>
                  </div>
                </div>
              </div>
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
            <div className="lp-faq-list" data-reveal="">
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
                <summary>Is FitTrackAI free?<span>+</span></summary>
                <p>FitTrackAI is free during early access, including the current AI Vision Trainer and fitness tracking experience.</p>
              </details>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="lp-section-sm">
          <div className="lp-wrap lp-cta-shell" data-reveal="">
            <p className="lp-eyebrow">Start with the full picture</p>
            <h2>Your progress deserves more than scattered data.</h2>
            <p>Bring nutrition, activity, weight, goals, and AI coaching into one place—and make every day of tracking more useful than the last.</p>
            <div className="lp-cta-actions">
              <Link className="lp-btn lp-btn-primary" to="/signup">Start tracking free</Link>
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
              <p>A complete fitness intelligence platform for nutrition, activity, weight, goals, AI coaching, and progress insights.</p>
            </div>
            <div className="lp-footer-col"><h3>Product</h3><a href="#trainer">AI Trainer</a><a href="#platform">Platform</a><a href="#privacy">Privacy</a></div>
            <div className="lp-footer-col"><h3>Account</h3><Link to="/signup">Create account</Link><Link to="/login">Sign in</Link><Link to="/dashboard">Dashboard</Link></div>
            <div className="lp-footer-col"><h3>Legal</h3><a href="/privacy">Privacy policy</a><a href="/terms">Terms of use</a><a href="#faq">FAQ</a></div>
          </div>
          <div className="lp-footer-bottom"><span>© 2026 FitTrackAI. All rights reserved.</span><span>On-device pose processing. No workout video upload.</span></div>
        </div>
      </footer>
    </div>
  );
}
