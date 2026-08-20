import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { IconWorkout } from "./Icons";

/**
 * Helper to get status colors
 */
function getStatusConfig(status) {
  switch (status) {
    case "completed": return { dot: "bg-ft-green", text: "text-ft-green", label: "Completed" };
    case "scheduled": return { dot: "bg-ft-gold", text: "text-ft-gold", label: "Scheduled" };
    case "rest":
    case "rest_day": return { dot: "bg-ft-faint", text: "text-ft-muted", label: "Rest" };
    default: return { dot: "bg-ft-muted", text: "text-ft-muted", label: status || "Unknown" };
  }
}

/**
 * Today's Workout Summary Card (Top Left)
 */
export function TodayWorkoutCard({ workout, isRestDay }) {
  if (isRestDay || !workout) {
    return (
      <div className="rounded-[20px] bg-ft-surface border border-ft-line p-6 shadow-ft-card flex flex-col h-full min-h-[160px] justify-center">
        <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ft-faint mb-4">Today's Focus</div>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-ft-surface-2 border border-ft-line flex items-center justify-center shadow-ft-sm">
            <IconWorkout className="w-6 h-6 text-ft-faint" />
          </div>
          <div>
            <div className="font-display text-xl font-bold text-ft-text mb-0.5">Rest Day</div>
            <div className="text-sm text-ft-muted">Recovery is built into your plan</div>
          </div>
        </div>
      </div>
    );
  }

  const st = getStatusConfig(workout.status);
  const exCount = workout.exercises?.length || 0;

  return (
    <div className="relative rounded-[20px] bg-ft-surface border border-ft-line p-6 shadow-ft-card h-full min-h-[160px] flex flex-col justify-between group overflow-hidden hover:border-ft-ember/20 transition-colors cursor-pointer">
      {/* Subtle background glow */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-ft-ember/10 rounded-full blur-3xl pointer-events-none -translate-x-1/2 -translate-y-1/2" />
      
      <div className="flex justify-between items-start relative z-10 mb-4">
        <div className="flex items-center gap-3">
           <div className="w-10 h-10 rounded-full bg-gradient-to-br from-ft-ember to-orange-600 flex items-center justify-center shadow-[0_0_15px_rgba(255,106,57,0.4)]">
             <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2c.5 3.5-1.5 6-1.5 6C12 10 14 9 14 9c0 3.5-2.5 6.5-6 6.5S2 15.5 2 12c0-4.5 4-8 4-8 0 3 1 5 2 6 1-2 3-5 4-8z"/></svg>
           </div>
           <div>
             <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-1">Today's Workout</div>
             <div className="font-display text-2xl font-bold text-ft-text tracking-tight">{workout.title}</div>
           </div>
        </div>
        <div className="w-8 h-8 rounded-full bg-ft-surface-2 flex items-center justify-center group-hover:bg-ft-surface-3 transition-colors">
          <svg className="w-4 h-4 text-ft-muted group-hover:text-ft-text" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
        </div>
      </div>

      <div className="flex items-center justify-between mt-auto relative z-10">
        <div className="flex items-center gap-3 font-mono text-[11px] text-ft-faint">
          <span>{exCount} exercises</span>
          {workout.activeCalorieTarget != null && (
            <>
              <span className="w-1 h-1 rounded-full bg-ft-line" />
              <span>~{workout.activeCalorieTarget} kcal est.</span>
            </>
          )}
        </div>
        
        <div className="flex items-center gap-1.5 bg-ft-surface-2/80 px-2.5 py-1 rounded-full">
          <div className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
          <span className={`font-mono text-[10px] font-bold uppercase tracking-wider ${st.text}`}>{st.label}</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Compact Weekly Day Card (Top Right Carousel)
 */
export function WeekDayCard({ day, isSelected, onClick }) {
  const isRest = day.title?.toLowerCase().includes("rest");
  const st = getStatusConfig(isRest ? "rest" : day.status);
  const exCount = day.exercises?.length || 0;
  
  // Format dates: 'Jun 30' etc.
  const dateObj = new Date(day.scheduledDateLocal);
  const dateStr = !isNaN(dateObj) ? dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : day.scheduledDateLocal;
  const dayName = !isNaN(dateObj) ? dateObj.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase() : day.dayLabel?.substring(0,3).toUpperCase();

  return (
    <button 
      onClick={onClick}
      className={`relative min-w-[140px] flex-shrink-0 text-left rounded-xl p-4 transition-all duration-200 border bg-ft-surface ${
        isSelected 
          ? "border-ft-gold shadow-[0_0_0_1px_rgba(245,185,66,1)] bg-gradient-to-b from-ft-surface to-ft-gold/5" 
          : "border-ft-line hover:border-ft-line-strong hover:bg-ft-surface-2"
      }`}
    >
      <div className="flex items-baseline justify-between mb-3">
        <div className={`font-mono text-[11px] font-bold ${isSelected ? "text-ft-gold" : "text-ft-muted"}`}>{dayName}</div>
        <div className="font-mono text-[10px] text-ft-faint">{dateStr}</div>
      </div>
      
      <div className="font-display text-[15px] font-bold text-ft-text mb-1 truncate">{day.title}</div>
      <div className="font-mono text-[10px] text-ft-faint mb-4">
        {isRest ? "Rest Day" : `${exCount} exercises${day.activeCalorieTarget != null ? ` · ~${day.activeCalorieTarget} kcal` : ''}`}
      </div>
      
      <div className="flex items-center gap-1.5 mt-auto">
        <div className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
        <span className={`font-mono text-[10px] font-bold uppercase tracking-wider ${st.text}`}>{st.label}</span>
      </div>
    </button>
  );
}

/**
 * Clean Exercise Row (Inside Accordion)
 */
function PlannedExerciseRow({ exercise, index }) {
  const isVision = exercise.visionSupported;

  return (
    <div className="flex items-center justify-between px-4 py-3 border-b border-ft-line/50 last:border-b-0 hover:bg-ft-surface-2/30 transition-colors group">
      <div className="flex items-center gap-4">
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-ft-surface-3 font-mono text-[11px] font-bold text-ft-muted group-hover:text-ft-text transition-colors shadow-sm">
          {index + 1}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-ft-text">{exercise.exerciseName}</span>
          {isVision && (
            <span className="font-mono text-[9px] font-bold text-ft-ember uppercase tracking-widest bg-ft-ember/10 px-1.5 py-0.5 rounded">AI</span>
          )}
        </div>
      </div>
      
      <div className="flex items-center gap-4 font-mono text-[11px] text-ft-muted">
        <div className="w-16 text-right"><span className="font-bold text-ft-text text-[13px]">{exercise.sets}</span> sets</div>
        <div className="w-1 h-1 rounded-full bg-ft-line" />
        <div className="w-16 text-left"><span className="font-bold text-ft-text text-[13px]">{exercise.reps}</span> reps</div>
      </div>
    </div>
  );
}

/**
 * Day Accordion (Bottom Section)
 */
export function DayAccordion({ day, isExpanded, onToggle, planMetadata }) {
  const isRest = day.title?.toLowerCase().includes("rest");
  const st = getStatusConfig(isRest ? "rest" : day.status);
  const hasVision = day.exercises?.some(ex => ex.visionSupported);
  const firstVisionEx = hasVision ? day.exercises.find(ex => ex.visionSupported) : null;
  const visionExId = firstVisionEx ? (firstVisionEx.visionExerciseId || (firstVisionEx.exerciseId === "pushup" ? "pushup" : firstVisionEx.exerciseId === "squat_bodyweight" ? "squat" : firstVisionEx.exerciseId === "lunge_bodyweight" ? "lunge" : firstVisionEx.exerciseId === "bicep_curl_dumbbell" ? "bicep-curl" : null)) : null;

  // Format date: 'Jul 1'
  const dateObj = new Date(day.scheduledDateLocal);
  const dateStr = !isNaN(dateObj) ? dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : day.scheduledDateLocal;
  const dayNameFull = !isNaN(dateObj) ? dateObj.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase() : day.dayLabel?.toUpperCase();

  if (isRest) {
    return (
      <div className="rounded-2xl bg-ft-surface-2/40 border border-ft-line overflow-hidden p-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="font-mono text-[11px] font-bold text-ft-muted w-24">{dayNameFull} <span className="font-normal mx-1">•</span> {dateStr}</div>
          <div className="flex items-center gap-2">
             <div className="w-2 h-2 rounded-full border border-ft-muted" />
             <div className="font-display text-[15px] font-bold text-ft-text">{day.title}</div>
             <div className="text-xs text-ft-faint ml-2 font-medium">Recovery & Mobility</div>
          </div>
        </div>
        <div className="px-4 py-1.5 rounded-full bg-ft-surface border border-ft-line font-mono text-[10px] font-bold text-ft-muted uppercase tracking-wider shadow-sm">
          Rest Day
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
      isExpanded ? "border-ft-gold/50 bg-ft-surface-2/20 shadow-ft-card" : "border-ft-line bg-ft-surface hover:bg-ft-surface-2/40"
    }`}>
      {/* Header (Clickable) */}
      <button 
        className="w-full px-5 py-4 flex items-center justify-between cursor-pointer"
        onClick={onToggle}
      >
        <div className="flex items-center gap-4">
          <div className={`font-mono text-[11px] font-bold w-28 text-left ${isExpanded ? "text-ft-gold" : "text-ft-muted"}`}>
            {dayNameFull} <span className="font-normal mx-1 text-ft-faint">•</span> {dateStr}
          </div>
          <div className="flex items-center gap-3">
             <div className={`w-2.5 h-2.5 rounded-full ${st.dot}`} />
             <div className="font-display text-[15px] font-bold text-ft-text">{day.title}</div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden sm:flex items-center gap-2 font-mono text-[11px] text-ft-faint">
            {day.activeCalorieTarget != null && (
              <span>~{day.activeCalorieTarget} kcal est.</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {hasVision && visionExId && (
              <Link
                to="/vision"
                state={{
                  ...(planMetadata || {}),
                  plannedExerciseId: firstVisionEx._id || firstVisionEx.exerciseId,
                  exerciseId: visionExId,
                  targetSets: firstVisionEx.sets,
                  targetReps: firstVisionEx.reps,
                }}
                onClick={(e) => e.stopPropagation()}
                className="px-4 py-1.5 rounded-full border border-ft-ember/30 bg-ft-ember/10 text-[11px] font-bold text-ft-ember uppercase tracking-wider font-mono hover:bg-ft-ember/20 hover:border-ft-ember/50 transition-all flex items-center gap-1.5 shadow-[0_0_10px_rgba(255,106,57,0.15)]"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2c.5 3.5-1.5 6-1.5 6C12 10 14 9 14 9c0 3.5-2.5 6.5-6 6.5S2 15.5 2 12c0-4.5 4-8 4-8 0 3 1 5 2 6 1-2 3-5 4-8z"/></svg>
                Launch AI
              </Link>
            )}
            
            <div className="w-6 h-6 flex items-center justify-center text-ft-muted">
              <svg 
                className={`w-4 h-4 transition-transform duration-300 ${isExpanded ? "rotate-180 text-ft-text" : ""}`} 
                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              >
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </div>
          </div>
        </div>
      </button>

      {/* Expanded Body */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden bg-ft-surface border-t border-ft-gold/20"
          >
            <div className="px-5 py-2">
              {(day.exercises || []).map((ex, idx) => (
                <PlannedExerciseRow key={ex._id || idx} exercise={ex} index={idx} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
