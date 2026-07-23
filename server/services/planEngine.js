/**
 * planEngine.js — Phase 3D
 *
 * Deterministic plan generation engine.
 * Selects a template, assigns exercises, and generates weekly schedules.
 *
 * Templates are conservative and rule-based — no generative AI.
 */

const exerciseLibrary = require("../data/exerciseLibrary.json");
const { startOfWeekMonday, dateKey } = require("./dateUtils");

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
  // Experience heuristic based on goal
  // (In V1, we use a simple mapping. Phase 3F may add user experience input.)
  const isIntermediate = goal === "build_muscle" || goal === "improve_endurance";

  if (isIntermediate) {
    if (availableDays >= 4) return { templateId: "intermediate_4day_upperlower", template: TEMPLATES.intermediate_4day_upperlower };
    if (availableDays >= 3) return { templateId: "intermediate_3day_fullbody", template: TEMPLATES.intermediate_3day_fullbody };
  }

  if (availableDays >= 3) return { templateId: "beginner_3day_fullbody", template: TEMPLATES.beginner_3day_fullbody };
  return { templateId: "beginner_2day_fullbody", template: TEMPLATES.beginner_2day_fullbody };
}

/**
 * Build plan days from a template, enriching with exercise library data.
 *
 * @param {Object} template
 * @param {string[]} availableWorkoutDays - weekday names sorted
 * @returns {Object[]} planDays
 */
function buildPlanDays(template, availableWorkoutDays) {
  // Sort workout days by weekday index
  const sortedDays = [...availableWorkoutDays].sort(
    (a, b) => (WEEKDAY_INDEX[a] ?? 7) - (WEEKDAY_INDEX[b] ?? 7)
  );

  // Take only as many days as the template requires
  const assignedDays = sortedDays.slice(0, template.requiredDays);

  return template.days.map((day, idx) => {
    const dayLabel = assignedDays[idx] || sortedDays[idx % sortedDays.length];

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
 * Generate a concrete weekly schedule from a plan.
 *
 * @param {Object} plan - WorkoutPlan document (with .days)
 * @param {number} weekNumber - which week (1-based)
 * @param {Date} [referenceDate] - date to determine the week (defaults to now)
 * @returns {{ weekStartDate: string, scheduledDays: Object[] }}
 */
function generateWeekSchedule(plan, weekNumber, referenceDate = new Date()) {
  const mondayDate = startOfWeekMonday(referenceDate);
  const weekStart = dateKey(mondayDate);

  const scheduledDays = plan.days
    .filter((d) => !d.isRestDay)
    .map((day) => {
      // Find the date for this day label in this week
      const dayIdx = WEEKDAY_INDEX[day.dayLabel];
      const scheduled = new Date(mondayDate);
      // Monday=1, so offset from Monday
      const offset = dayIdx === 0 ? 6 : dayIdx - 1; // Sunday=6 offset from Monday
      scheduled.setDate(scheduled.getDate() + offset);

      return {
        planDayId: day._id,
        scheduledDateLocal: dateKey(scheduled),
        dayLabel: day.dayLabel,
        title: day.title,
        status: "scheduled",
      };
    });

  // Sort by date
  scheduledDays.sort((a, b) => a.scheduledDateLocal.localeCompare(b.scheduledDateLocal));

  return { weekStartDate: weekStart, scheduledDays };
}

/**
 * Main entry: Generate a complete workout plan for a user profile.
 *
 * @param {Object} params
 * @param {string} params.goal
 * @param {string[]} params.availableWorkoutDays - weekday names
 * @returns {{ success: true, planData: Object, weekSchedule: Object } | { success: false, error: string }}
 */
function generateWorkoutPlan({ goal, availableWorkoutDays }) {
  if (!availableWorkoutDays || availableWorkoutDays.length === 0) {
    return { success: false, error: "No workout days selected." };
  }

  if (availableWorkoutDays.length < 2) {
    return { success: false, error: "At least 2 workout days are required for a plan." };
  }

  // 1. Select template
  const { templateId, template } = selectTemplate(availableWorkoutDays.length, goal);

  // 2. Build plan days
  const days = buildPlanDays(template, availableWorkoutDays);

  // 3. Generate initial week schedule
  const weekSchedule = generateWeekSchedule(
    { days },
    1
  );

  return {
    success: true,
    planData: {
      templateId,
      planVersion: 1,
      goal,
      experience: template.experience,
      days,
      generatedFrom: {
        availableDaysPerWeek: availableWorkoutDays.length,
        availableWorkoutDays,
      },
    },
    weekSchedule,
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
