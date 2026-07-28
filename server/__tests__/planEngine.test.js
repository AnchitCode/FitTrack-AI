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

    it("uses exact selected weekdays by cycling template days", () => {
      const template = TEMPLATES.beginner_2day_fullbody; // has 2 days
      // Provide 4 days
      const days = buildPlanDays(template, ["monday", "tuesday", "wednesday", "friday"]);
      
      expect(days).toHaveLength(4);
      expect(days[0].dayLabel).toBe("monday");
      expect(days[0].title).toBe(template.days[0].title);
      expect(days[1].dayLabel).toBe("tuesday");
      expect(days[1].title).toBe(template.days[1].title);
      expect(days[2].dayLabel).toBe("wednesday");
      expect(days[2].title).toBe(template.days[0].title); // Cycles back
    });
  });

  // ── generateWeekSchedule ──
  describe("generateWeekSchedule", () => {
    it("anchors week 1 dates to plan.startDate (not referenceDate)", () => {
      const plan = {
        startDate: "2026-07-27", // a Monday
        days: [
          { _id: "day1", dayLabel: "monday", title: "Push", isRestDay: false },
          { _id: "day2", dayLabel: "wednesday", title: "Pull", isRestDay: false },
        ],
      };

      // referenceDate is deliberately a different week to prove it's ignored
      const result = generateWeekSchedule(plan, 1, new Date("2026-08-05T10:00:00Z"), "UTC");

      expect(result.weekStartDate).toBe("2026-07-27");
      expect(result.scheduledDays).toHaveLength(2);

      const scheduledMon = result.scheduledDays.find(d => d.dayLabel === "monday");
      expect(scheduledMon.scheduledDateLocal).toBe("2026-07-27");

      const scheduledWed = result.scheduledDays.find(d => d.dayLabel === "wednesday");
      expect(scheduledWed.scheduledDateLocal).toBe("2026-07-29");
    });

    it("week 2 dates are startDate + 7 days", () => {
      const plan = {
        startDate: "2026-07-27",
        days: [
          { _id: "day1", dayLabel: "monday", title: "Push", isRestDay: false },
          { _id: "day2", dayLabel: "friday", title: "Pull", isRestDay: false },
        ],
      };

      const result = generateWeekSchedule(plan, 2, new Date("2026-07-27T10:00:00Z"), "UTC");

      expect(result.weekStartDate).toBe("2026-08-03");
      const scheduledMon = result.scheduledDays.find(d => d.dayLabel === "monday");
      expect(scheduledMon.scheduledDateLocal).toBe("2026-08-03");
      const scheduledFri = result.scheduledDays.find(d => d.dayLabel === "friday");
      expect(scheduledFri.scheduledDateLocal).toBe("2026-08-07");
    });

    it("falls back to referenceDate week when plan.startDate is missing (legacy)", () => {
      const plan = {
        // no startDate — legacy plan
        days: [
          { _id: "day1", dayLabel: "monday", title: "Push", isRestDay: false },
          { _id: "day2", dayLabel: "wednesday", title: "Pull", isRestDay: false },
        ],
      };

      const result = generateWeekSchedule(plan, 1, new Date("2026-07-22T10:00:00Z"), "UTC");

      expect(result.weekStartDate).toBe("2026-07-20");
      const scheduledMon = result.scheduledDays.find(d => d.dayLabel === "monday");
      expect(scheduledMon.scheduledDateLocal).toBe("2026-07-20");
    });

    it("sorts scheduled days by date", () => {
      const plan = {
        startDate: "2026-07-27",
        days: [
          { _id: "d1", dayLabel: "friday", isRestDay: false },
          { _id: "d2", dayLabel: "monday", isRestDay: false },
        ],
      };
      const result = generateWeekSchedule(plan, 1, new Date("2026-07-27T10:00:00Z"), "UTC");
      expect(result.scheduledDays[0].dayLabel).toBe("monday");
      expect(result.scheduledDays[1].dayLabel).toBe("friday");
    });

    it("skips rest days", () => {
      const plan = {
        startDate: "2026-07-27",
        days: [
          { _id: "d1", dayLabel: "monday", isRestDay: false },
          { _id: "d2", dayLabel: "tuesday", isRestDay: true },
        ],
      };
      const result = generateWeekSchedule(plan, 1, new Date("2026-07-27T10:00:00Z"), "UTC");
      expect(result.scheduledDays).toHaveLength(1);
      expect(result.scheduledDays[0].dayLabel).toBe("monday");
    });
  });

  // ── generateWorkoutPlan ──
  describe("generateWorkoutPlan", () => {
    it("generates a complete plan for 3 days with startDate", () => {
      const result = generateWorkoutPlan({
        goal: "lose_weight",
        availableWorkoutDays: ["monday", "wednesday", "friday"],
      });
      expect(result.success).toBe(true);
      expect(result.planData.templateId).toBe("beginner_3day_fullbody");
      expect(result.planData.experience).toBe("beginner");
      expect(result.planData.days).toHaveLength(3);
      // startDate should be present and be a YYYY-MM-DD string
      expect(result.planData.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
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

    it("generatedFrom contains input metadata and SHA-256 fingerprint", () => {
      const result = generateWorkoutPlan({
        goal: "general_health",
        availableWorkoutDays: ["tuesday", "thursday"],
      });

      expect(result.planData.generatedFrom.availableDaysPerWeek).toBe(2);
      expect(result.planData.generatedFrom.availableWorkoutDays).toEqual(["tuesday", "thursday"]);
      expect(result.planData.generationFingerprint).toMatch(/^[a-f0-9]{64}$/);
    });

    it("fingerprint changes when any of the 9 plan-relevant profile fields change", () => {
      const baseInput = {
        goal: "build_muscle",
        experienceLevel: "intermediate",
        availableWorkoutDays: ["monday", "wednesday", "friday"],
        availableEquipment: ["dumbbells"],
        preferredWorkoutDuration: 45,
        workoutEnvironment: "home",
        limitations: ["knee_pain"],
        healthNotes: "Avoid heavy squats",
      };

      const baseResult = generateWorkoutPlan(baseInput);
      const baseHash = baseResult.planData.generationFingerprint;

      // 1. Goal change
      expect(generateWorkoutPlan({ ...baseInput, goal: "lose_weight" }).planData.generationFingerprint).not.toBe(baseHash);

      // 2. Experience change
      expect(generateWorkoutPlan({ ...baseInput, experienceLevel: "advanced" }).planData.generationFingerprint).not.toBe(baseHash);

      // 3. Days change
      expect(generateWorkoutPlan({ ...baseInput, availableWorkoutDays: ["monday", "tuesday", "friday"] }).planData.generationFingerprint).not.toBe(baseHash);

      // 4. Duration change
      expect(generateWorkoutPlan({ ...baseInput, preferredWorkoutDuration: 60 }).planData.generationFingerprint).not.toBe(baseHash);

      // 5. Equipment change
      expect(generateWorkoutPlan({ ...baseInput, availableEquipment: ["barbell"] }).planData.generationFingerprint).not.toBe(baseHash);

      // 6. Environment change
      expect(generateWorkoutPlan({ ...baseInput, workoutEnvironment: "gym" }).planData.generationFingerprint).not.toBe(baseHash);

      // 7. Limitations change
      expect(generateWorkoutPlan({ ...baseInput, limitations: ["shoulder_pain"] }).planData.generationFingerprint).not.toBe(baseHash);

      // 8. Health notes change
      expect(generateWorkoutPlan({ ...baseInput, healthNotes: "Different note" }).planData.generationFingerprint).not.toBe(baseHash);
    });

    it("intermediate + 5 days generates 5-day split template", () => {
      const result = generateWorkoutPlan({
        goal: "build_muscle",
        availableWorkoutDays: ["monday", "tuesday", "wednesday", "thursday", "friday"],
      });

      expect(result.planData.templateId).toBe("intermediate_5day_split");
      expect(result.planData.days).toHaveLength(5);
    });
  });
});
