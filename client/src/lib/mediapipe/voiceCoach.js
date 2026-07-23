/**
 * Voice Coaching Engine
 *
 * Uses the Web Speech API (window.speechSynthesis) to provide
 * real-time spoken feedback during AI Vision workouts.
 *
 * Features:
 * - Rep count announcements (every Nth rep)
 * - Form correction cues (debounced to avoid spam)
 * - Milestone celebrations (10, 25, 50, 100 reps)
 * - Workout start/complete announcements
 * - Priority queue (HIGH interrupts MEDIUM)
 * - Silent degradation on unsupported browsers
 */

const PRIORITY = { HIGH: 2, MEDIUM: 1 };

const DEFAULTS = {
  enabled: true,
  volume: 0.8,
  rate: 1.1,
  lang: "en-US",
  formCueCooldownMs: 5000,
  repAnnouncementInterval: 5,
  milestones: [10, 25, 50, 100],
};

const MILESTONE_PHRASES = {
  10: ["10 reps! Keep it up!", "10 reps! You're on fire!"],
  25: ["25 reps! Amazing pace!", "25 reps! Crushing it!"],
  50: ["50 reps! Beast mode!", "50 reps! Incredible!"],
  100: ["100 reps! Legendary!", "100 reps! Absolute champion!"],
};

/**
 * Create a new voice coach instance.
 *
 * @param {Object} [options] - Override default config
 * @returns {{ announceRep, announceFormCue, announceMilestone, announceWorkoutStart, announceWorkoutComplete, setEnabled, cancel, dispose, isSupported, isEnabled }}
 */
export function createVoiceCoach(options = {}) {
  const config = { ...DEFAULTS, ...options };
  const synth =
    typeof window !== "undefined" && window.speechSynthesis
      ? window.speechSynthesis
      : null;
  const supported = !!synth;

  let enabled = config.enabled && supported;
  const lastFormCues = new Map(); // feedbackString → timestamp
  let speaking = false;
  let queue = []; // { text, priority }
  let selectedVoice = null;

  if (supported) {
    const initVoices = () => {
      const voices = synth.getVoices();
      if (voices.length > 0) {
        selectedVoice =
          voices.find((v) => v.lang.startsWith("en") && (v.name.includes("Google") || v.name.includes("Samantha") || v.name.includes("Alex") || v.name.includes("Daniel"))) ||
          voices.find((v) => v.lang.startsWith("en") && !v.name.toLowerCase().includes("whisper")) ||
          null;
      }
    };
    initVoices();
    if (synth.onvoiceschanged !== undefined) {
      synth.onvoiceschanged = initVoices;
    }
  }

  // ── Core speech ─────────────────────────────────────

  function speak(text, priority = PRIORITY.MEDIUM) {
    if (!enabled || !synth) return;

    // HIGH priority interrupts current speech
    if (priority === PRIORITY.HIGH && speaking) {
      synth.cancel();
      speaking = false;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.volume = config.volume;
    utterance.rate = config.rate;
    utterance.lang = config.lang;
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.onstart = () => {
      speaking = true;
    };
    utterance.onend = () => {
      speaking = false;
      processQueue();
    };
    utterance.onerror = () => {
      speaking = false;
      processQueue();
    };

    if (priority === PRIORITY.HIGH || !speaking) {
      synth.speak(utterance);
    } else {
      // Queue medium-priority items when already speaking
      queue.push({ text, priority });
    }
  }

  function processQueue() {
    if (queue.length === 0 || speaking) return;
    queue.sort((a, b) => b.priority - a.priority);
    const next = queue.shift();
    if (next) speak(next.text, next.priority);
  }

  // ── Public API ──────────────────────────────────────

  /**
   * Announce a completed rep. Only speaks every Nth rep.
   * @param {number} count
   */
  function announceRep(count) {
    if (!enabled || count <= 0) return;
    if (count % config.repAnnouncementInterval === 0) {
      speak(`${count}`, PRIORITY.HIGH);
    }
  }

  /**
   * Announce a form correction cue. Debounced: same feedback won't
   * repeat within formCueCooldownMs.
   * @param {string} feedback
   */
  function announceFormCue(feedback) {
    if (!enabled || !feedback) return;

    const now = Date.now();
    const lastTime = lastFormCues.get(feedback);

    if (lastTime && now - lastTime < config.formCueCooldownMs) {
      return; // Too recent — skip
    }

    lastFormCues.set(feedback, now);
    speak(feedback, PRIORITY.MEDIUM);
  }

  /**
   * Announce a milestone with a random motivational phrase.
   * @param {number} count
   */
  function announceMilestone(count) {
    if (!enabled) return;
    const phrases = MILESTONE_PHRASES[count];
    if (phrases) {
      const phrase = phrases[Math.floor(Math.random() * phrases.length)];
      speak(phrase, PRIORITY.HIGH);
    }
  }

  /**
   * Announce workout start.
   * @param {string} exerciseName
   */
  function announceWorkoutStart(exerciseName) {
    if (!enabled) return;
    speak(`Starting ${exerciseName}. Let's go!`, PRIORITY.HIGH);
  }

  /**
   * Announce set completion.
   * @param {number} setNum
   * @param {number} totalSets
   */
  function announceSetComplete(setNum, totalSets) {
    if (!enabled) return;
    speak(`Set ${setNum} of ${totalSets} complete! Take a rest.`, PRIORITY.HIGH);
  }

  /**
   * Announce workout completion with summary stats.
   * @param {number} totalReps
   * @param {number} accuracy - form accuracy percentage
   */
  function announceWorkoutComplete(totalReps, accuracy) {
    if (!enabled) return;
    const msg =
      totalReps > 0
        ? `Great workout! ${totalReps} reps with ${accuracy}% form accuracy.`
        : "Workout complete. Try again for a longer session!";
    speak(msg, PRIORITY.HIGH);
  }

  /**
   * Enable or disable voice coaching.
   * @param {boolean} value
   */
  function setEnabled(value) {
    enabled = value && supported;
    if (!enabled) cancel();
  }

  /** Cancel all pending and current speech. */
  function cancel() {
    if (synth) synth.cancel();
    queue = [];
    speaking = false;
  }

  /** Full cleanup. */
  function dispose() {
    cancel();
    lastFormCues.clear();
  }

  return {
    announceRep,
    announceFormCue,
    announceMilestone,
    announceSetComplete,
    announceWorkoutStart,
    announceWorkoutComplete,
    setEnabled,
    cancel,
    dispose,
    get isSupported() {
      return supported;
    },
    get isEnabled() {
      return enabled;
    },
  };
}
