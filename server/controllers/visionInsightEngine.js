/**
 * Vision Insight Engine
 *
 * Pure function module that generates vision-specific insights
 * from VisionSession data. Separated from Express controller
 * for testability.
 *
 * IMPORTANT: Every calculation guards against empty data, zero
 * counts, NaN, and Infinity. When there isn't enough valid data,
 * the insight is simply skipped rather than returning misleading values.
 */

const { safeDivide, safeRound, safeAvg } = require("../services/safeMath");

// ── Exercise display names ────────────────────────────

const EXERCISE_NAMES = {
  squat: "Squats",
  pushup: "Push-ups",
  "bicep-curl": "Bicep Curls",
  lunge: "Lunges",
};

function exName(id) {
  return EXERCISE_NAMES[id] || id;
}

// ── Main generator ────────────────────────────────────

/**
 * Generate vision-specific insights from session data.
 *
 * @param {Array} sessions        - VisionSession docs (last 30 days, most recent first)
 * @param {Array} recentActivities - ActivityLog docs (last 7 days) for AI-vs-manual split
 * @returns {Array<{ type: string, title: string, message: string, meta: Object }>}
 */
function generateVisionInsights(sessions, recentActivities) {
  const insights = [];

  // ── Guard: no sessions at all ─────────────────────
  if (!Array.isArray(sessions) || sessions.length === 0) {
    return insights;
  }

  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const fourteenDaysAgo = new Date(now);
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

  const thisWeek = sessions.filter(
    (s) => s.completedAt && new Date(s.completedAt) >= sevenDaysAgo
  );
  const lastWeek = sessions.filter((s) => {
    if (!s.completedAt) return false;
    const d = new Date(s.completedAt);
    return d >= fourteenDaysAgo && d < sevenDaysAgo;
  });

  // ── 1. Form Accuracy Trend ────────────────────────
  // Requires ≥ 2 sessions in BOTH weeks to produce a meaningful trend.
  if (thisWeek.length >= 2 && lastWeek.length >= 2) {
    const thisAvg = safeAvg(thisWeek.map((s) => s.formAccuracy));
    const lastAvg = safeAvg(lastWeek.map((s) => s.formAccuracy));

    if (thisAvg != null && lastAvg != null) {
      const delta = safeRound(thisAvg - lastAvg);
      if (delta != null) {
        const dir =
          delta > 0 ? "improved" : delta < 0 ? "decreased" : "stayed stable";
        insights.push({
          type: "vision",
          title: "Form Accuracy Trend",
          message:
            delta === 0
              ? `Your form accuracy stayed stable at ${safeRound(thisAvg)}% this week.`
              : `Your form accuracy ${dir} by ${Math.abs(delta)}% this week (${safeRound(lastAvg)}% → ${safeRound(thisAvg)}%).`,
          meta: {
            thisWeekAvg: safeRound(thisAvg),
            lastWeekAvg: safeRound(lastAvg),
            delta,
          },
        });
      }
    }
  }

  // ── 2. Per-Exercise Breakdown ─────────────────────
  const byExercise = {};
  for (const s of sessions) {
    if (!s.exerciseType) continue;
    if (!byExercise[s.exerciseType]) {
      byExercise[s.exerciseType] = { reps: 0, accuracies: [], sessions: 0 };
    }
    byExercise[s.exerciseType].reps += s.totalReps || 0;
    if (s.formAccuracy != null && isFinite(s.formAccuracy)) {
      byExercise[s.exerciseType].accuracies.push(s.formAccuracy);
    }
    byExercise[s.exerciseType].sessions++;
  }

  const exerciseEntries = Object.entries(byExercise);

  if (exerciseEntries.length > 0) {
    const parts = exerciseEntries.map(([id, data]) => {
      const avg = safeAvg(data.accuracies);
      const name = exName(id);
      return avg != null
        ? `${name}: ${data.reps} reps (${safeRound(avg)}% form)`
        : `${name}: ${data.reps} reps`;
    });

    insights.push({
      type: "vision",
      title: "Exercise Breakdown",
      message: parts.join(" · "),
      meta: { exercises: Object.keys(byExercise) },
    });
  }

  // ── 3. Session Frequency ──────────────────────────
  // NOTE: No hardcoded target. Personalized targets come from the workout plan (Phase 3D+).
  if (thisWeek.length > 0) {
    insights.push({
      type: "vision",
      title: "AI Workout Frequency",
      message: `You completed ${thisWeek.length} AI workout${thisWeek.length === 1 ? "" : "s"} this week.`,
      meta: { count: thisWeek.length },
    });
  }

  // ── 4. Personal Best This Week ────────────────────
  if (thisWeek.length > 0) {
    const validThisWeek = thisWeek.filter(
      (s) => s.totalReps != null && isFinite(s.totalReps) && s.totalReps > 0
    );
    if (validThisWeek.length > 0) {
      const best = validThisWeek.reduce((top, s) =>
        (s.totalReps || 0) > (top.totalReps || 0) ? s : top
      );
      if (best.totalReps > 0) {
        insights.push({
          type: "vision",
          title: "Personal Best This Week",
          message: `${best.totalReps} ${exName(best.exerciseType)} in one session — your best this week! 🎉`,
          meta: { reps: best.totalReps, exercise: best.exerciseType },
        });
      }
    }
  }

  // ── 5. AI vs Manual Split ─────────────────────────
  // Requires ≥ 2 total logs AND ≥ 1 AI log to be meaningful.
  if (Array.isArray(recentActivities) && recentActivities.length >= 2) {
    const aiCount = recentActivities.filter(
      (l) => l.source === "ai-vision"
    ).length;
    const total = recentActivities.length;

    if (aiCount > 0 && total > 0) {
      const pct = safeDivide(aiCount * 100, total);
      const rounded = safeRound(pct);
      if (rounded != null) {
        insights.push({
          type: "vision",
          title: "AI vs Manual Tracking",
          message: `${rounded}% of your workouts this week were AI-tracked (${aiCount} of ${total}).`,
          meta: { aiCount, manualCount: total - aiCount, total, pct: rounded },
        });
      }
    }
  }

  // ── 6. Per-Exercise Form Improvement ──────────────
  // Requires ≥ 3 sessions of the same exercise with valid formAccuracy.
  for (const [exerciseId, data] of exerciseEntries) {
    if (data.sessions < 3) continue;

    const exSessions = sessions
      .filter(
        (s) =>
          s.exerciseType === exerciseId &&
          s.formAccuracy != null &&
          isFinite(s.formAccuracy) &&
          s.completedAt
      )
      .sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt));

    if (exSessions.length < 3) continue;

    const half = Math.ceil(exSessions.length / 2);
    const firstHalfAvg = safeAvg(
      exSessions.slice(0, half).map((s) => s.formAccuracy)
    );
    const secondHalfAvg = safeAvg(
      exSessions.slice(half).map((s) => s.formAccuracy)
    );

    if (firstHalfAvg == null || secondHalfAvg == null) continue;

    const delta = safeRound(secondHalfAvg - firstHalfAvg);
    if (delta == null || delta === 0) continue;

    const name = exName(exerciseId);
    insights.push({
      type: "vision",
      title: `${name} Form Progress`,
      message:
        delta > 0
          ? `Your ${name.toLowerCase()} form improved from ${safeRound(firstHalfAvg)}% to ${safeRound(secondHalfAvg)}% over ${exSessions.length} sessions.`
          : `Your ${name.toLowerCase()} form dipped from ${safeRound(firstHalfAvg)}% to ${safeRound(secondHalfAvg)}%. Try slowing down your reps.`,
      meta: {
        exercise: exerciseId,
        firstAvg: safeRound(firstHalfAvg),
        lastAvg: safeRound(secondHalfAvg),
        delta,
        sessionCount: exSessions.length,
      },
    });
  }

  // ── 7. Weakest Form Exercise ──────────────────────
  // Requires ≥ 2 different exercises with valid accuracy AND ≥ 2 sessions each.
  const withAccuracy = exerciseEntries
    .map(([id, data]) => {
      if (data.sessions < 2) return null;
      const avg = safeAvg(data.accuracies);
      return avg != null ? { id, avg, sessions: data.sessions } : null;
    })
    .filter(Boolean);

  if (withAccuracy.length >= 2) {
    withAccuracy.sort((a, b) => a.avg - b.avg);
    const weakest = withAccuracy[0];
    if (weakest.avg < 80) {
      insights.push({
        type: "vision",
        title: "Focus Area",
        message: `Your ${exName(weakest.id).toLowerCase()} form averages ${safeRound(weakest.avg)}% — try slower, controlled reps to improve.`,
        meta: { exercise: weakest.id, avg: safeRound(weakest.avg) },
      });
    }
  }

  return insights;
}

module.exports = { generateVisionInsights };
