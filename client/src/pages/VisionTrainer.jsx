import React, { useState, useRef, useCallback, useEffect } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { api } from "../services/api";
import {
  initPoseDetector,
  detectPose,
  disposePoseDetector,
} from "../lib/mediapipe/poseDetector";
import {
  computeAngleFromLandmarks,
  averageAngles,
} from "../lib/mediapipe/angleCalculator";
import { createRepCounter } from "../lib/mediapipe/repCounter";
import { drawSkeleton } from "../lib/mediapipe/skeletonRenderer";
import { getExercise } from "../lib/mediapipe/exercises";
import { createVoiceCoach } from "../lib/mediapipe/voiceCoach";

import VisionExerciseSelector from "../components/vision/VisionExerciseSelector";
import VisionCountdown from "../components/vision/VisionCountdown";
import VisionSessionSummary from "../components/vision/VisionSessionSummary";

// ── FSM states ──────────────────────────────────────
const S = {
  IDLE: "IDLE",
  CAMERA_SETUP: "CAMERA_SETUP",
  MODEL_LOADING: "MODEL_LOADING",
  COUNTDOWN: "COUNTDOWN",
  ACTIVE: "ACTIVE",
  PAUSED: "PAUSED",
  COMPLETED: "COMPLETED",
  ERROR: "ERROR",
};

export default function VisionTrainer() {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // ── State ──
  const [fsm, setFsm] = useState(S.IDLE);
  const [selectedExercise, setSelectedExercise] = useState(null);

  // Phase 3F: Plan metadata & target sets/reps
  const [planMetadata, setPlanMetadata] = useState(null);
  const [targetSets, setTargetSets] = useState(null);
  const [targetReps, setTargetReps] = useState(null);
  const [currentSet, setCurrentSet] = useState(1);

  const [reps, setReps] = useState(0);
  const [goodFormReps, setGoodFormReps] = useState(0);
  const [badFormReps, setBadFormReps] = useState(0);
  const [completedSetsData, setCompletedSetsData] = useState([]);

  const [formGood, setFormGood] = useState(true);
  const [feedback, setFeedback] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [calories, setCalories] = useState(0);
  const [error, setError] = useState(null);
  // No hardcoded fallback — weight comes from API. Null means "not loaded yet".
  const [userWeight, setUserWeight] = useState(null);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  // Phase 3A: Client-generated UUID for idempotent session saves.
  // Generated once when the workout session starts, reused on retries.
  const [sessionRequestId, setSessionRequestId] = useState(null);

  // ── Refs (survive re-renders, used in rAF loop) ──
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const detectorRef = useRef(null);
  const counterRef = useRef(null);
  const rafRef = useRef(null);
  const timerRef = useRef(null);
  const startRef = useRef(null);
  const fsmRef = useRef(fsm);
  const exerciseRef = useRef(null);
  const weightRef = useRef(null);
  const isResumingRef = useRef(false);
  const prevElapsedRef = useRef(0);
  const voiceRef = useRef(null);
  const prevRepsRef = useRef(0);
  const lastSetEndRepsRef = useRef(0);
  const lastSetEndGoodRepsRef = useRef(0);
  const lastSetEndBadRepsRef = useRef(0);

  // Keep refs in sync with React state
  useEffect(() => { fsmRef.current = fsm; }, [fsm]);
  useEffect(() => { weightRef.current = userWeight; }, [userWeight]);

  // Fetch user weight once on mount
  useEffect(() => {
    api.get("/insights/summary")
      .then(({ data }) => {
        if (data.cards?.currentWeight) setUserWeight(data.cards.currentWeight);
      })
      .catch(() => {});

    // Phase 3F: Auto-select exercise if launched with plan metadata
    const state = location.state;
    const queryEx = searchParams.get("exerciseId");

    const exId = state?.exerciseId || queryEx;
    const planId = state?.planId || searchParams.get("planId");
    const planDayId = state?.planDayId || searchParams.get("planDayId");
    const plannedExerciseId = state?.plannedExerciseId || searchParams.get("plannedExerciseId");
    const scheduledDateLocal = state?.scheduledDateLocal || searchParams.get("scheduledDateLocal");
    const tSets = Number(state?.targetSets || searchParams.get("targetSets")) || null;
    const tReps = Number(state?.targetReps || searchParams.get("targetReps")) || null;

    if (exId && planId && plannedExerciseId) {
      setPlanMetadata({
        planId,
        planVersion: Number(state?.planVersion || searchParams.get("planVersion")) || 1,
        planDayId,
        plannedExerciseId,
        scheduledDateLocal: scheduledDateLocal || new Date().toISOString().split("T")[0],
      });
      setTargetSets(tSets);
      setTargetReps(tReps);
      handleSelect(exId);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => cleanup, []);

  // ── Helpers ───────────────────────────────────────

  function cleanup() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    disposePoseDetector(detectorRef.current);
    detectorRef.current = null;
    voiceRef.current?.dispose();
    voiceRef.current = null;
  }

  /** Sync canvas dimensions to the video's native resolution. */
  function syncCanvas() {
    const v = videoRef.current;
    const c = canvasRef.current;
    if (v && c && v.videoWidth) {
      c.width = v.videoWidth;
      c.height = v.videoHeight;
    }
  }

  // ── FSM Transitions ───────────────────────────────

  async function handleSelect(exerciseId) {
    setSelectedExercise(exerciseId);
    exerciseRef.current = getExercise(exerciseId);
    setError(null);
    // Phase 3A: Generate sessionRequestId once at workout start.
    // Reused on retries to ensure idempotent saves.
    setSessionRequestId(crypto.randomUUID());
    setFsm(S.CAMERA_SETUP);

    try {
      await setupCamera();
      setFsm(S.MODEL_LOADING);
      await loadModel(exerciseId);
      setFsm(S.COUNTDOWN);
    } catch (err) {
      setError(err.message || "Setup failed.");
      setFsm(S.ERROR);
    }
  }

  async function setupCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error(
        "Your browser doesn't support camera access. Try Chrome or Edge."
      );
    }

    const stream = await navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      })
      .catch((err) => {
        if (err.name === "NotAllowedError")
          throw new Error("Camera access denied. Please allow it in browser settings.");
        if (err.name === "NotFoundError")
          throw new Error("No camera detected. Connect a camera and try again.");
        throw new Error("Camera access failed. Check your device.");
      });

    streamRef.current = stream;

    const video = videoRef.current;
    if (video) {
      video.srcObject = stream;
      await new Promise((r) => { video.onloadedmetadata = r; });
      await video.play();
      syncCanvas();
    }
  }

  async function loadModel(exerciseId) {
    detectorRef.current = await initPoseDetector();
    counterRef.current = createRepCounter(getExercise(exerciseId));
    voiceRef.current = createVoiceCoach({ enabled: voiceEnabled });
  }

  // ── Countdown callbacks ───────────────────────────

  const handleCountdownDone = useCallback(() => {
    if (isResumingRef.current) {
      // Resume: restart timers from previous elapsed
      isResumingRef.current = false;
      startRef.current = Date.now() - prevElapsedRef.current * 1000;
    } else {
      // Fresh start
      startRef.current = Date.now();
      setReps(0);
      setGoodFormReps(0);
      setBadFormReps(0);
      setElapsed(0);
      setCalories(0);
      setFormGood(true);
      setFeedback("");
      counterRef.current?.reset();
      prevRepsRef.current = 0;
    }

    // Announce workout start (only on fresh starts)
    if (!isResumingRef.current) {
      voiceRef.current?.announceWorkoutStart(exerciseRef.current?.name || "");
    }

    // Start elapsed timer
    timerRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
    }, 1000);

    setFsm(S.ACTIVE);

    // Kick off detection loop
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  // ── Detection loop ────────────────────────────────

  function tick(ts) {
    if (fsmRef.current !== S.ACTIVE) return;

    const landmarks = detectPose(detectorRef.current, videoRef.current, ts);
    const canvas = canvasRef.current;

    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (landmarks && landmarks.length > 0) {
        const ex = exerciseRef.current;

        // 1. Angle
        const aL = computeAngleFromLandmarks(landmarks, ...ex.primaryAngle.left);
        const aR = computeAngleFromLandmarks(landmarks, ...ex.primaryAngle.right);
        const angle = averageAngles(aL, aR);

        // 2. Form
        const form = ex.checkForm(landmarks);

        // 3. Reps
        const state = counterRef.current.update(angle, form);

        // 4. Voice coaching & Set tracking
        if (state.reps > prevRepsRef.current) {
          voiceRef.current?.announceRep(state.reps);

          // Check set completion if targetReps is defined
          if (targetReps && targetReps > 0 && state.reps % targetReps === 0) {
            const completedSetNum = Math.floor(state.reps / targetReps);
            setCurrentSet(completedSetNum + 1);
            voiceRef.current?.announceSetComplete(completedSetNum, targetSets || completedSetNum);
          } else if ([10, 25, 50, 100].includes(state.reps)) {
            voiceRef.current?.announceMilestone(state.reps);
          }
          prevRepsRef.current = state.reps;
        }
        if (!form.good) {
          voiceRef.current?.announceFormCue(form.feedback);
        }

        // 5. Calories (use fetched weight, fallback to 70 only for calorie display estimate)
        const displayWeight = weightRef.current || 70;
        const cal = state.reps * ex.caloriesPerRep * (displayWeight / 70);

        // 6. Push to React
        setReps(state.reps);
        setGoodFormReps(state.goodFormReps);
        setBadFormReps(state.badFormReps);
        setFormGood(form.good);
        setFeedback(form.feedback);
        setCalories(cal);

        // 6. Draw
        drawSkeleton(ctx, landmarks, canvas.width, canvas.height, form.good);
      }
    }

    rafRef.current = requestAnimationFrame(tick);
  }

  // ── Set Recording ──────────────────────────────────
  function recordSetIfAny() {
    const setReps = reps - lastSetEndRepsRef.current;
    if (setReps > 0) {
      const setGood = goodFormReps - lastSetEndGoodRepsRef.current;
      const setBad = badFormReps - lastSetEndBadRepsRef.current;
      const setFa = setReps > 0 ? Math.round((setGood / setReps) * 100) : null;
      setCompletedSetsData((prev) => [
        ...prev,
        { reps: setReps, goodFormReps: setGood, badFormReps: setBad, formAccuracy: setFa },
      ]);
      lastSetEndRepsRef.current = reps;
      lastSetEndGoodRepsRef.current = goodFormReps;
      lastSetEndBadRepsRef.current = badFormReps;
    }
  }

  // ── Controls ──────────────────────────────────────

  function handlePause() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    prevElapsedRef.current = elapsed;
    voiceRef.current?.cancel();
    recordSetIfAny();
    setFsm(S.PAUSED);
  }

  function handleResume() {
    isResumingRef.current = true;
    setFsm(S.COUNTDOWN);
  }

  function handleStop() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (timerRef.current) clearInterval(timerRef.current);

    recordSetIfAny();

    // Announce completion before cleanup
    const fa = reps > 0 ? Math.round((goodFormReps / reps) * 100) : 100;
    voiceRef.current?.announceWorkoutComplete(reps, fa);

    // Release hardware
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    disposePoseDetector(detectorRef.current);
    detectorRef.current = null;

    setFsm(S.COMPLETED);
  }

  function handleNew() {
    cleanup();
    setReps(0);
    setGoodFormReps(0);
    setBadFormReps(0);
    setFormGood(true);
    setFeedback("");
    setElapsed(0);
    setCalories(0);
    setSelectedExercise(null);
    setError(null);
    exerciseRef.current = null;
    isResumingRef.current = false;
    prevElapsedRef.current = 0;
    prevRepsRef.current = 0;
    setSessionRequestId(null);
    setFsm(S.IDLE);
  }

  // ── Derived ───────────────────────────────────────

  const formAccuracy = reps > 0 ? Math.round((goodFormReps / reps) * 100) : 100;
  const exerciseName = exerciseRef.current?.name ?? "";
  const showCamera = [S.COUNTDOWN, S.ACTIVE, S.PAUSED].includes(fsm);
  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;
  const timeStr = `${mins}:${String(secs).padStart(2, "0")}`;

  // ── Render ────────────────────────────────────────

  return (
    <div className="max-w-[1400px] mx-auto pb-12">
      {/* ── Header ── */}
      <motion.div
        className="relative w-full rounded-[24px] overflow-hidden mb-12 border border-ft-line bg-ft-surface min-h-[240px] flex items-center p-8 lg:p-12 shadow-ft-card"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        {/* Background Atmosphere */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-ft-surface via-ft-surface/80 to-transparent z-10" />
          <div className="absolute top-1/2 right-[15%] -translate-y-1/2 w-64 h-64 rounded-full bg-ft-ember/20 blur-[80px] opacity-80" />
          
          {/* Cinematic Athlete Hero Visual (Squat Artwork) */}
          <div className="absolute inset-y-0 right-0 w-[55%] hidden md:flex items-center justify-end opacity-90 z-0 overflow-hidden">
            <img 
              src="/assets/squat-artwork.png" 
              alt="" 
              aria-hidden="true"
              className="w-[120%] h-[120%] object-cover opacity-80"
              style={{
                objectPosition: "50% 25%",
                maskImage: "linear-gradient(to right, transparent 0%, black 30%, black 90%, transparent 100%), linear-gradient(to top, transparent 0%, black 15%, black 85%, transparent 100%)",
                WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 30%, black 90%, transparent 100%), linear-gradient(to top, transparent 0%, black 15%, black 85%, transparent 100%)",
                WebkitMaskComposite: "source-in",
                maskComposite: "intersect",
                filter: "saturate(.85) contrast(1.1) brightness(0.7)"
              }}
            />
            {/* Dark blend overlay to ensure text readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-ft-surface via-ft-surface/40 to-transparent pointer-events-none" />
          </div>
        </div>

        <div className="relative z-20 max-w-xl">
          <div className="flex items-center gap-4 mb-4">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-ft-text">
              AI Vision Trainer
            </h1>
            <span className="rounded-full bg-ft-ember/15 border border-ft-ember/30 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ft-ember shadow-[0_0_15px_rgba(255,106,57,0.3)]">
              AI Powered
            </span>
          </div>
          <p className="text-base sm:text-lg text-ft-muted leading-relaxed">
            Real-time pose detection, automatic rep counting, and live form feedback.
          </p>
        </div>
      </motion.div>

      {/* ── Camera viewport (always mounted, visibility toggled) ── */}
      <div className={showCamera ? "block mb-8" : "hidden"}>
        <div className="relative w-full rounded-2xl overflow-hidden bg-ft-bg border border-ft-line shadow-ft">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full block"
            style={{ transform: "scaleX(-1)" }}
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ transform: "scaleX(-1)" }}
          />

          {/* ── Active HUD ── */}
          {fsm === S.ACTIVE && (
            <>
              {/* Top center: exercise + timer */}
              <div className="absolute top-4 left-1/2 -translate-x-1/2">
                <div className="border border-ft-line bg-ft-surface/60 backdrop-blur-md rounded-xl px-4 py-2 flex items-center gap-3">
                  <span className="text-sm font-bold text-ft-text">{exerciseName}</span>
                  <span className="text-sm font-mono font-bold text-ft-ember">{timeStr}</span>
                </div>
              </div>

              {/* Top-left: rep counter & plan targets */}
              <div className="absolute top-4 left-4">
                <div className="border border-ft-line bg-ft-surface/60 backdrop-blur-md rounded-2xl px-5 py-3 text-center min-w-[100px]">
                  <div className="text-4xl font-display font-bold text-ft-text tabular-nums">
                    {reps}
                    {targetReps && <span className="text-sm font-normal text-ft-muted">/{targetReps}</span>}
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-ft-muted mt-0.5">
                    {targetSets ? `Set ${Math.min(currentSet, targetSets)} of ${targetSets}` : "Reps"}
                  </div>
                </div>
              </div>

              {/* Top-right: form indicator */}
              <div className="absolute top-4 right-4">
                <div
                  className={`border border-ft-line bg-ft-surface/60 backdrop-blur-md rounded-2xl px-4 py-3 text-center transition-colors duration-300 ${
                    formGood ? "border-ft-green/30" : "border-ft-red/30"
                  }`}
                >
                  <div className={`text-2xl ${formGood ? "text-ft-green" : "text-ft-red"}`}>
                    {formGood ? "✓" : "✗"}
                  </div>
                  <div
                    className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 ${
                      formGood ? "text-ft-green" : "text-ft-red"
                    }`}
                  >
                    {formGood ? "Good" : "Fix"}
                  </div>
                </div>
              </div>

              {/* Bottom center: feedback + controls */}
              {!formGood && feedback && (
                <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-10">
                  <div className="rounded-xl bg-ft-red/20 border border-ft-red/30 px-4 py-2 backdrop-blur-sm">
                    <span className="text-sm font-semibold text-ft-red">{feedback}</span>
                  </div>
                </div>
              )}

              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3">
                <button
                  onClick={() => {
                    const next = !voiceEnabled;
                    setVoiceEnabled(next);
                    voiceRef.current?.setEnabled(next);
                  }}
                  className="border border-ft-line bg-ft-surface/60 backdrop-blur-md rounded-xl px-3.5 py-2.5 text-lg transition-colors hover:bg-ft-surface-2"
                  title={voiceEnabled ? "Mute voice coach" : "Unmute voice coach"}
                >
                  {voiceEnabled ? "🔊" : "🔇"}
                </button>
                <button
                  onClick={handlePause}
                  className="border border-ft-line bg-ft-surface/60 backdrop-blur-md rounded-xl px-5 py-2.5 text-sm font-semibold text-ft-text hover:bg-ft-surface-2 transition-colors"
                >
                  ⏸ Pause
                </button>
                <button
                  onClick={handleStop}
                  className="rounded-xl bg-ft-red/20 border border-ft-red/30 px-5 py-2.5 text-sm font-semibold text-ft-red hover:bg-ft-red/30 transition-colors"
                >
                  ⏹ Stop
                </button>
              </div>
            </>
          )}

          {/* ── Countdown overlay ── */}
          {fsm === S.COUNTDOWN && <VisionCountdown onComplete={handleCountdownDone} />}

          {/* ── Paused overlay ── */}
          {fsm === S.PAUSED && (
            <div className="absolute inset-0 z-40 flex items-center justify-center bg-ft-bg/70 backdrop-blur-sm rounded-2xl">
              <div className="text-center">
                <div className="text-5xl mb-2 select-none">⏸</div>
                <div className="text-xl font-bold text-ft-text mb-1">Workout Paused</div>
                <div className="text-sm text-ft-muted mb-6">
                  {reps} reps · {timeStr}
                </div>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={handleResume}
                    className="rounded-xl bg-gradient-to-r from-ft-ember to-ft-ember px-6 py-3 text-sm font-bold text-ft-text hover:-translate-y-0.5 hover:shadow-ft-glow-ember transition-all"
                  >
                    ▶ Resume
                  </button>
                  <button
                    onClick={handleStop}
                    className="rounded-xl border border-ft-line bg-ft-surface-2/50 px-6 py-3 text-sm font-semibold text-ft-text hover:bg-ft-surface-2 transition-colors"
                  >
                    ⏹ End Workout
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── IDLE: exercise selector ── */}
      {fsm === S.IDLE && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-sm font-bold uppercase tracking-widest text-ft-faint mb-5 pl-1">
            Choose Your Exercise
          </h2>
          <VisionExerciseSelector onSelect={handleSelect} />
        </motion.div>
      )}

      {/* ── CAMERA_SETUP ── */}
      {fsm === S.CAMERA_SETUP && (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="w-12 h-12 border-4 border-ft-ember/30 border-t-neon-blue rounded-full animate-spin mb-4" />
          <div className="text-lg font-semibold text-ft-text">
            Requesting camera access…
          </div>
          <div className="text-sm text-ft-muted mt-1">
            Please allow camera access when prompted
          </div>
        </div>
      )}

      {/* ── MODEL_LOADING ── */}
      {fsm === S.MODEL_LOADING && (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="w-12 h-12 border-4 border-ft-ember/30 border-t-neon-purple rounded-full animate-spin mb-4" />
          <div className="text-lg font-semibold text-ft-text">
            Loading AI model…
          </div>
          <div className="text-sm text-ft-muted mt-1">
            Downloading pose detection engine (~3 MB)
          </div>
        </div>
      )}

      {/* ── COMPLETED ── */}
      {fsm === S.COMPLETED && (
        <VisionSessionSummary
          exerciseType={selectedExercise}
          reps={reps}
          goodFormReps={goodFormReps}
          badFormReps={badFormReps}
          formAccuracy={formAccuracy}
          sets={completedSetsData}
          durationSeconds={elapsed}
          caloriesBurned={calories}
          sessionRequestId={sessionRequestId}
          planMetadata={planMetadata}
          onNewWorkout={handleNew}
        />
      )}

      {/* ── ERROR ── */}
      {fsm === S.ERROR && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-ft-lg border border-ft-line bg-ft-surface p-8 max-w-lg mx-auto text-center"
        >
          <div className="text-4xl mb-3">⚠️</div>
          <div className="text-xl font-bold text-ft-text mb-2">Something went wrong</div>
          <div className="text-sm text-ft-muted mb-6">{error}</div>
          <button
            onClick={handleNew}
            className="rounded-xl bg-gradient-to-r from-ft-ember to-ft-ember px-6 py-3 text-sm font-bold text-ft-text hover:-translate-y-0.5 hover:shadow-ft-glow-ember transition-all"
          >
            Try Again
          </button>
        </motion.div>
      )}
    </div>
  );
}
