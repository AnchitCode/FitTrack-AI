/**
 * planEngine.test.js — Phase 3D
 *
 * Tests for the deterministic workout plan engine.
 */

const {
  selectTemplate,
  buildPlanDays,
  generateWeekSchedule,
  generateWorkoutPlan,
  TEMPLATES,
  WEEKDAY_INDEX,
} = require("../services/planEngine");

describe("planEngine", () => {
  // ── Template Selection ──
  describe("selectTemplate", () => {
    it("beginner + 2 days → beginner_2day_fullbody", () => {
      const { templateId } = selectTemplate(2, "general_health");
      expect(templateId).toBe("beginner_2day_fullbody");
    });

    it("beginner + 3 days → beginner_3day_fullbody", () => {
      const { templateId } = selectTemplate(3, "general_health");
      expect(templateId).toBe("beginner_3day_fullbody");
    });

    it("intermediate (build_muscle) + 4 days → intermediate_4day_upperlower", () => {
      const { templateId } = selectTemplate(4, "build_muscle");
      expect(templateId).toBe("intermediate_4day_upperlower");
    });

    it("intermediate (build_muscle) + 3 days → intermediate_3day_fullbody", () => {
      const { templateId } = selectTemplate(3, "build_muscle");
      expect(templateId).toBe("intermediate_3day_fullbody");
    });

    it("improve_endurance + 3 days → intermediate_3day_fullbody", () => {
      const { templateId } = selectTemplate(3, "improve_endurance");
      expect(templateId).toBe("intermediate_3day_fullbody");
    });

    it("lose_weight + 5 days → beginner_3day_fullbody (non-intermediate)", () => {
      const { templateId } = selectTemplate(5, "lose_weight");
      expect(templateId).toBe("beginner_3day_fullbody");
    });

    it("1 day → fallback to beginner_2day_fullbody", () => {
      const { templateId } = selectTemplate(1, "general_health");
      expect(templateId).toBe("beginner_2day_fullbody");
    });
  });

  // ── Plan Day Building ──
  describe("buildPlanDays", () => {
    it("assigns correct day labels from available days", () => {
      const template = TEMPLATES.beginner_3day_fullbody;
      const days = buildPlanDays(template, ["monday", "wednesday", "friday"]);

      expect(days).toHaveLength(3);
      expect(days[0].dayLabel).toBe("monday");
      expect(days[1].dayLabel).toBe("wednesday");
      expect(days[2].dayLabel).toBe("friday");
    });

    it("sorts days by weekday index", () => {
      const template = TEMPLATES.beginner_2day_fullbody;
      // Unsorted input
      const days = buildPlanDays(template, ["friday", "monday", "wednesday"]);

      expect(days[0].dayLabel).toBe("monday");
      expect(days[1].dayLabel).toBe("wednesday"); // first 2 sorted: mon, wed (not fri)
    });

    it("enriches exercises with library data", () => {
      const template = TEMPLATES.beginner_2day_fullbody;
      const days = buildPlanDays(template, ["monday", "thursday"]);

      const firstExercise = days[0].exercises[0];
      expect(firstExercise.exerciseName).toBe("Bodyweight Squat");
      expect(firstExercise.exerciseId).toBe("squat_bodyweight");
      expect(firstExercise.order).toBe(1);
    });

    it("marks vision-supported exercises", () => {
      const template = TEMPLATES.beginner_2day_fullbody;
      const days = buildPlanDays(template, ["monday", "thursday"]);

      const squat = days[0].exercises.find((e) => e.exerciseId === "squat_bodyweight");
      expect(squat.visionSupported).toBe(true);
      expect(squat.visionExerciseId).toBe("squat");

      const plank = days[0].exercises.find((e) => e.exerciseId === "plank");
      expect(plank.visionSupported).toBe(false);
    });

    it("uses only requiredDays from available days", () => {
      const template = TEMPLATES.beginner_2day_fullbody; // requires 2
      const days = buildPlanDays(template, ["monday", "tuesday", "wednesday", "friday"]);

      expect(days).toHaveLength(2);
    });
  });

  // ── Week Schedule ──
  describe("generateWeekSchedule", () => {
    it("generates schedule with correct date format", () => {
      const plan = {
        days: [
          { _id: "day1", dayLabel: "monday", title: "Full Body A", isRestDay: false },
          { _id: "day2", dayLabel: "wednesday", title: "Full Body B", isRestDay: false },
        ],
      };

      const { weekStartDate, scheduledDays } = generateWeekSchedule(plan, 1);

      expect(weekStartDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(scheduledDays).toHaveLength(2);
      expect(scheduledDays[0].dayLabel).toBe("monday");
      expect(scheduledDays[0].scheduledDateLocal).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(scheduledDays[0].status).toBe("scheduled");
    });

    it("sorts scheduled days by date", () => {
      const plan = {
        days: [
          { _id: "day1", dayLabel: "friday", title: "Day 1", isRestDay: false },
          { _id: "day2", dayLabel: "monday", title: "Day 2", isRestDay: false },
        ],
      };

      const { scheduledDays } = generateWeekSchedule(plan, 1);
      expect(scheduledDays[0].scheduledDateLocal <= scheduledDays[1].scheduledDateLocal).toBe(true);
    });

    it("skips rest days", () => {
      const plan = {
        days: [
          { _id: "day1", dayLabel: "monday", title: "Workout", isRestDay: false },
          { _id: "day2", dayLabel: "wednesday", title: "Rest", isRestDay: true },
        ],
      };

      const { scheduledDays } = generateWeekSchedule(plan, 1);
      expect(scheduledDays).toHaveLength(1);
    });
  });

  // ── Full Plan Generation ──
  describe("generateWorkoutPlan", () => {
    it("generates a complete plan for 3 days", () => {
      const result = generateWorkoutPlan({
        goal: "lose_weight",
        availableWorkoutDays: ["monday", "wednesday", "friday"],
      });

      expect(result.success).toBe(true);
      expect(result.planData.templateId).toBe("beginner_3day_fullbody");
      expect(result.planData.experience).toBe("beginner");
      expect(result.planData.days).toHaveLength(3);
      expect(result.weekSchedule.scheduledDays.length).toBeGreaterThan(0);
    });

    it("same inputs produce identical plan (deterministic)", () => {
      const input = {
        goal: "build_muscle",
        availableWorkoutDays: ["monday", "tuesday", "thursday", "friday"],
      };
      const r1 = generateWorkoutPlan(input);
      const r2 = generateWorkoutPlan(input);

      expect(r1.planData.templateId).toBe(r2.planData.templateId);
      expect(r1.planData.days.length).toBe(r2.planData.days.length);
      expect(r1.planData.days[0].exercises.length).toBe(r2.planData.days[0].exercises.length);
    });

    it("returns error for empty workout days", () => {
      const result = generateWorkoutPlan({ goal: "lose_weight", availableWorkoutDays: [] });
      expect(result.success).toBe(false);
      expect(result.error).toContain("No workout days");
    });

    it("returns error for < 2 workout days", () => {
      const result = generateWorkoutPlan({ goal: "lose_weight", availableWorkoutDays: ["monday"] });
      expect(result.success).toBe(false);
      expect(result.error).toContain("2 workout days");
    });

    it("intermediate + 4 days generates upper/lower split", () => {
      const result = generateWorkoutPlan({
        goal: "build_muscle",
        availableWorkoutDays: ["monday", "tuesday", "thursday", "friday"],
      });

      expect(result.planData.templateId).toBe("intermediate_4day_upperlower");
      expect(result.planData.days).toHaveLength(4);

      // Check split structure
      const focuses = result.planData.days.map((d) => d.focus);
      expect(focuses).toEqual(["upper", "lower", "upper", "lower"]);
    });

    it("all exercises have required fields", () => {
      const result = generateWorkoutPlan({
        goal: "maintain_fitness",
        availableWorkoutDays: ["monday", "wednesday", "friday"],
      });

      for (const day of result.planData.days) {
        for (const ex of day.exercises) {
          expect(ex.exerciseId).toBeDefined();
          expect(ex.exerciseName).toBeDefined();
          expect(ex.sets).toBeGreaterThan(0);
          expect(ex.reps).toBeGreaterThan(0);
          expect(ex.order).toBeGreaterThan(0);
          expect(typeof ex.visionSupported).toBe("boolean");
        }
      }
    });

    it("generatedFrom contains input metadata", () => {
      const result = generateWorkoutPlan({
        goal: "general_health",
        availableWorkoutDays: ["tuesday", "thursday"],
      });

      expect(result.planData.generatedFrom.availableDaysPerWeek).toBe(2);
      expect(result.planData.generatedFrom.availableWorkoutDays).toEqual(["tuesday", "thursday"]);
    });
  });
});
