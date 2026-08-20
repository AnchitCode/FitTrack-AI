/**
 * planEngine.js — Phase 3D
 *
 * Deterministic plan generation engine.
 * Selects a template, assigns exercises, and generates weekly schedules.
 *
 * Templates are conservative and rule-based — no generative AI.
 */

const exerciseLibrary = require("../data/exerciseLibrary.json");
const { startOfWeekMonday, dateKey, nextMondayStr, startOfWeekMondayStr } = require("./dateUtils");

// ── Weekday mapping ──
const WEEKDAY_INDEX = {
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
  sunday: 0,
};

// ── Template Definitions ──

const TEMPLATES = {
  beginner_2day_fullbody: {
    id: "beginner_2day_fullbody",
    experience: "beginner",
    requiredDays: 2,
    description: "Full body × 2 — great starting point for beginners",
    days: [
      {
        title: "Full Body A",
        focus: "full_body",
        exercises: [
          { id: "squat_bodyweight", sets: 3, reps: 12 },
          { id: "pushup", sets: 3, reps: 8 },
          { id: "dumbbell_row", sets: 3, reps: 10 },
          { id: "glute_bridge", sets: 3, reps: 15 },
          { id: "plank", sets: 3, reps: 30, notes: "Hold for 30 seconds" },
        ],
      },
      {
        title: "Full Body B",
        focus: "full_body",
        exercises: [
          { id: "lunge_bodyweight", sets: 3, reps: 10 },
          { id: "incline_pushup", sets: 3, reps: 12 },
          { id: "bicep_curl_dumbbell", sets: 3, reps: 12 },
          { id: "superman", sets: 3, reps: 12 },
          { id: "bicycle_crunch", sets: 3, reps: 20 },
        ],
      },
    ],
  },

  beginner_3day_fullbody: {
    id: "beginner_3day_fullbody",
    experience: "beginner",
    requiredDays: 3,
    description: "Full body × 3 — balanced beginner program",
    days: [
      {
        title: "Full Body A",
        focus: "full_body",
        exercises: [
          { id: "squat_bodyweight", sets: 3, reps: 12 },
          { id: "pushup", sets: 3, reps: 10 },
          { id: "dumbbell_row", sets: 3, reps: 10 },
          { id: "plank", sets: 3, reps: 30, notes: "Hold for 30 seconds" },
          { id: "calf_raise", sets: 3, reps: 15 },
        ],
      },
      {
        title: "Full Body B",
        focus: "full_body",
        exercises: [
          { id: "lunge_bodyweight", sets: 3, reps: 10 },
          { id: "overhead_press_dumbbell", sets: 3, reps: 10 },
          { id: "bicep_curl_dumbbell", sets: 3, reps: 12 },
          { id: "glute_bridge", sets: 3, reps: 15 },
          { id: "bicycle_crunch", sets: 3, reps: 20 },
        ],
      },
      {
        title: "Full Body C",
        focus: "full_body",
        exercises: [
          { id: "step_up", sets: 3, reps: 10 },
          { id: "tricep_dip", sets: 3, reps: 10 },
          { id: "dumbbell_row", sets: 3, reps: 10 },
          { id: "wall_sit", sets: 3, reps: 30, notes: "Hold for 30 seconds" },
          { id: "superman", sets: 3, reps: 12 },
        ],
      },
    ],
  },

  intermediate_3day_fullbody: {
    id: "intermediate_3day_fullbody",
    experience: "intermediate",
    requiredDays: 3,
    description: "Full body × 3 — higher volume for intermediates",
    days: [
      {
        title: "Full Body A — Strength Focus",
        focus: "full_body",
        exercises: [
          { id: "goblet_squat", sets: 4, reps: 10 },
          { id: "pushup", sets: 4, reps: 12 },
          { id: "dumbbell_row", sets: 4, reps: 10 },
          { id: "overhead_press_dumbbell", sets: 3, reps: 10 },
          { id: "plank", sets: 3, reps: 45, notes: "Hold for 45 seconds" },
        ],
      },
      {
        title: "Full Body B — Hypertrophy Focus",
        focus: "full_body",
        exercises: [
          { id: "lunge_bodyweight", sets: 4, reps: 12 },
          { id: "chest_fly_dumbbell", sets: 3, reps: 12 },
          { id: "bicep_curl_dumbbell", sets: 3, reps: 12 },
          { id: "lateral_raise", sets: 3, reps: 12 },
          { id: "bicycle_crunch", sets: 3, reps: 25 },
        ],
      },
      {
        title: "Full Body C — Conditioning",
        focus: "full_body",
        exercises: [
          { id: "squat_bodyweight", sets: 4, reps: 15 },
          { id: "burpee", sets: 3, reps: 10 },
          { id: "mountain_climber", sets: 3, reps: 20 },
          { id: "deadlift_dumbbell", sets: 3, reps: 10 },
          { id: "tricep_dip", sets: 3, reps: 12 },
        ],
      },
    ],
  },

  intermediate_5day_split: {
    id: "intermediate_5day_split",
    experience: "intermediate",
    requiredDays: 5,
    description: "5-day split: Push/Pull/Legs/Upper/Lower",
    days: [
      {
        title: "Push (Chest, Shoulders, Triceps)",
        focus: "upper",
        exercises: [
          { id: "pushup", sets: 4, reps: 12 },
          { id: "overhead_press_dumbbell", sets: 3, reps: 10 },
          { id: "chest_fly_dumbbell", sets: 3, reps: 12 },
          { id: "tricep_dip", sets: 3, reps: 12 },
          { id: "lateral_raise", sets: 3, reps: 15 },
        ],
      },
      {
        title: "Pull (Back, Biceps)",
        focus: "upper",
        exercises: [
          { id: "dumbbell_row", sets: 4, reps: 10 },
          { id: "bicep_curl_dumbbell", sets: 3, reps: 12 },
          { id: "superman", sets: 3, reps: 15 },
          { id: "plank", sets: 3, reps: 60, notes: "Hold for 60 seconds" },
        ],
      },
      {
        title: "Legs (Quads, Hamstrings, Calves)",
        focus: "lower",
        exercises: [
          { id: "goblet_squat", sets: 4, reps: 12 },
          { id: "lunge_bodyweight", sets: 3, reps: 10 },
          { id: "deadlift_dumbbell", sets: 3, reps: 12 },
          { id: "calf_raise", sets: 4, reps: 15 },
        ],
      },
      {
        title: "Upper Body Power",
        focus: "upper",
        exercises: [
          { id: "incline_pushup", sets: 3, reps: 10 },
          { id: "dumbbell_row", sets: 3, reps: 10 },
          { id: "overhead_press_dumbbell", sets: 3, reps: 10 },
          { id: "bicep_curl_dumbbell", sets: 3, reps: 10 },
          { id: "tricep_dip", sets: 3, reps: 10 },
        ],
      },
      {
        title: "Lower Body Conditioning",
        focus: "lower",
        exercises: [
          { id: "squat_bodyweight", sets: 4, reps: 15 },
          { id: "step_up", sets: 3, reps: 12 },
          { id: "glute_bridge", sets: 3, reps: 15 },
          { id: "bicycle_crunch", sets: 3, reps: 20 },
        ],
      },
    ],
  },

  intermediate_4day_upperlower: {
    id: "intermediate_4day_upperlower",
    experience: "intermediate",
    requiredDays: 4,
    description: "Upper/Lower split × 2 — balanced intermediate program",
    days: [
      {
        title: "Upper Body A",
        focus: "upper",
        exercises: [
          { id: "pushup", sets: 4, reps: 12 },
          { id: "dumbbell_row", sets: 4, reps: 10 },
          { id: "overhead_press_dumbbell", sets: 3, reps: 10 },
          { id: "bicep_curl_dumbbell", sets: 3, reps: 12 },
          { id: "tricep_dip", sets: 3, reps: 12 },
        ],
      },
      {
        title: "Lower Body A",
        focus: "lower",
        exercises: [
          { id: "goblet_squat", sets: 4, reps: 10 },
          { id: "deadlift_dumbbell", sets: 4, reps: 10 },
          { id: "lunge_bodyweight", sets: 3, reps: 12 },
          { id: "calf_raise", sets: 3, reps: 15 },
          { id: "glute_bridge", sets: 3, reps: 15 },
        ],
      },
      {
        title: "Upper Body B",
        focus: "upper",
        exercises: [
          { id: "chest_fly_dumbbell", sets: 3, reps: 12 },
          { id: "dumbbell_row", sets: 3, reps: 12 },
          { id: "lateral_raise", sets: 3, reps: 12 },
          { id: "bicep_curl_dumbbell", sets: 3, reps: 10 },
          { id: "plank", sets: 3, reps: 45, notes: "Hold for 45 seconds" },
        ],
      },
      {
        title: "Lower Body B",
        focus: "lower",
        exercises: [
          { id: "squat_bodyweight", sets: 4, reps: 15 },
          { id: "step_up", sets: 3, reps: 12 },
          { id: "wall_sit", sets: 3, reps: 45, notes: "Hold for 45 seconds" },
          { id: "superman", sets: 3, reps: 15 },
          { id: "bicycle_crunch", sets: 3, reps: 25 },
        ],
      },
    ],
  },
};

// Build a lookup map from the exercise library
const exerciseMap = {};
for (const ex of exerciseLibrary.exercises) {
  exerciseMap[ex.id] = ex;
}

/**
 * Select the best template based on available days and experience.
 *
 * Strategy:
 *   - Beginner: 2 or 3 days → full body
 *   - Intermediate: 3 → full body, 4+ → upper/lower split
 *   - Default to beginner if not enough days
 *
 * @param {number} availableDays - number of workout days
 * @param {string} goal - fitness goal
 * @returns {{ templateId: string, template: Object }}
 */
function selectTemplate(availableDays, goal) {
  const isIntermediate = goal === "build_muscle" || goal === "improve_endurance";

  if (isIntermediate) {
    if (availableDays >= 5) return { templateId: "intermediate_5day_split", template: TEMPLATES.intermediate_5day_split };
    if (availableDays >= 4) return { templateId: "intermediate_4day_upperlower", template: TEMPLATES.intermediate_4day_upperlower };
    if (availableDays >= 3) return { templateId: "intermediate_3day_fullbody", template: TEMPLATES.intermediate_3day_fullbody };
  }

  if (availableDays >= 3) return { templateId: "beginner_3day_fullbody", template: TEMPLATES.beginner_3day_fullbody };
  return { templateId: "beginner_2day_fullbody", template: TEMPLATES.beginner_2day_fullbody };
}

/**
 * Build plan days from a template, enriching with exercise library data.
 * Assigns exactly one workout day to each selected weekday cyclically.
 */
function buildPlanDays(template, availableWorkoutDays) {
  const sortedDays = [...availableWorkoutDays].sort(
    (a, b) => (WEEKDAY_INDEX[a] ?? 7) - (WEEKDAY_INDEX[b] ?? 7)
  );

  return sortedDays.map((dayLabel, idx) => {
    const day = template.days[idx % template.days.length];

    const exercises = day.exercises.map((ex, order) => {
      const libEx = exerciseMap[ex.id];
      return {
        exerciseId: ex.id,
        exerciseName: libEx?.name || ex.id,
        sets: ex.sets,
        reps: ex.reps,
        restSeconds: ex.restSeconds || libEx?.restSeconds || 60,
        order: order + 1,
        visionSupported: libEx?.visionSupported || false,
        visionExerciseId: libEx?.visionExerciseId || undefined,
        notes: ex.notes || libEx?.notes || undefined,
      };
    });

    return {
      dayLabel,
      title: day.title,
      focus: day.focus,
      isRestDay: false,
      exercises,
    };
  });
}

/**
 * Parse a "YYYY-MM-DD" string into a local-noon Date using the explicit
 * Date(y,m,d) constructor.  Avoids the ambiguity of new Date("...T12:00:00")
 * which some engines may interpret as UTC.
 */
function parseDateStr(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

/** Format a local Date back to "YYYY-MM-DD". */
function formatLocalDate(dt) {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Generate a concrete weekly schedule from a plan in a given timezone.
 *
 * Date anchoring strategy:
 *   - If plan.startDate exists, the week's Monday = startDate + (weekNumber - 1) * 7 days.
 *     This ensures all weeks are deterministically anchored to the plan's start.
 *   - If plan.startDate is missing (legacy plans), fall back to startOfWeekMondayStr(referenceDate).
 *
 * Week 1 uses plan.startDate directly (adds 0 days).
 * Week N uses startDate + (N - 1) × 7 days.
 */
function generateWeekSchedule(plan, weekNumber, referenceDate = new Date(), timezone = "UTC") {
  const { startOfWeekMondayStr } = require("./dateUtils");

  let mondayStr;
  if (plan.startDate) {
    // Anchor to plan.startDate + (weekNumber - 1) * 7 days
    const anchor = parseDateStr(plan.startDate);
    anchor.setDate(anchor.getDate() + (weekNumber - 1) * 7);
    mondayStr = formatLocalDate(anchor);
  } else {
    // Legacy fallback — use referenceDate's week Monday
    mondayStr = startOfWeekMondayStr(referenceDate, timezone);
  }

  if (!mondayStr) throw new Error("Invalid reference date or timezone for schedule generation.");

  const weekStart = mondayStr;

  const scheduledDays = plan.days
    .filter((d) => !d.isRestDay)
    .map((day) => {
      const dayIdx = WEEKDAY_INDEX[day.dayLabel];
      // Monday=1, Tue=2... Sun=0. We need offset from Monday.
      const offset = dayIdx === 0 ? 6 : dayIdx - 1;

      const localDate = parseDateStr(mondayStr);
      localDate.setDate(localDate.getDate() + offset);
      const scheduledDateLocal = formatLocalDate(localDate);

      return {
        planDayId: day._id,
        scheduledDateLocal,
        dayLabel: day.dayLabel,
        title: day.title,
        status: "scheduled",
      };
    });

  scheduledDays.sort((a, b) => a.scheduledDateLocal.localeCompare(b.scheduledDateLocal));

  return { weekStartDate: weekStart, scheduledDays };
}

/**
 * Main entry: Generate a complete workout plan for a user profile.
 */
function generateWorkoutPlan({
  goal,
  experienceLevel,
  availableWorkoutDays,
  availableEquipment,
  preferredWorkoutDuration,
  workoutEnvironment,
  limitations,
  healthNotes,
  timezone = "UTC",
  referenceDate,
}) {
  if (!availableWorkoutDays || availableWorkoutDays.length === 0) {
    return { success: false, error: "No workout days selected." };
  }

  if (availableWorkoutDays.length < 2) {
    return { success: false, error: "At least 2 workout days are required for a plan." };
  }

  const { templateId, template } = selectTemplate(availableWorkoutDays.length, goal);
  const days = buildPlanDays(template, availableWorkoutDays);

  // Compute startDate as the Monday of the current week so that the plan
  // covers today even when the user creates a profile mid-week.
  const startDate = startOfWeekMondayStr(referenceDate || new Date(), timezone);

  // Generate SHA-256 fingerprint from all plan-relevant profile fields
  const crypto = require("crypto");
  const fingerprintData = {
    goal: goal || "",
    experience: experienceLevel || "beginner",
    availableWorkoutDays: [...(availableWorkoutDays || [])].sort(),
    availableDaysCount: (availableWorkoutDays || []).length,
    preferredWorkoutDuration: preferredWorkoutDuration || 60,
    availableEquipment: [...(availableEquipment || [])].sort(),
    workoutEnvironment: workoutEnvironment || "gym",
    limitations: [...(limitations || [])].sort(),
    healthNotes: healthNotes || "",
  };
  const generationFingerprint = crypto
    .createHash("sha256")
    .update(JSON.stringify(fingerprintData))
    .digest("hex");

  return {
    success: true,
    planData: {
      templateId,
      planVersion: 1,
      goal,
      experience: template.experience,
      days,
      startDate,
      generationFingerprint,
      generatedFrom: {
        availableDaysPerWeek: availableWorkoutDays.length,
        availableWorkoutDays,
      },
    },
    templateDescription: template.description,
  };
}

module.exports = {
  selectTemplate,
  buildPlanDays,
  generateWeekSchedule,
  generateWorkoutPlan,
  TEMPLATES,
  WEEKDAY_INDEX,
};
