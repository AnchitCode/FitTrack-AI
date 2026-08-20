import React from "react";

function parseLocalDate(dateStr) {
  if (!dateStr) return new Date();
  const [y, m, d] = dateStr.split("-");
  return new Date(y, m - 1, d);
}

export default function WeeklyReviewCard({ review, aiCoachSlot }) {
  if (!review) return null;

  const { nutrition, workouts, weight, vision, activeCalories, goalProgress, recommendation } = review;
  const startDate = parseLocalDate(review.weekStart);
  const endDate = parseLocalDate(review.weekEnd);

  const formatDateRange = () => {
    return `${startDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${endDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
  };

  const isKeepPlan = recommendation.type === "keep_plan";
  const recColor = isKeepPlan ? "text-[#FF8A2A]" : "text-[#FF8A2A]";
  const RecIcon = isKeepPlan ? "✓" : "!";

  return (
    <div className="space-y-6 font-inter">
      {/* Date Header / Review Summary */}
      <div className="bg-[#1D1A18] rounded-[20px] p-6 sm:p-8 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-4">
           <div className="w-12 h-12 flex-shrink-0 rounded-full flex items-center justify-center bg-[#2A2623] border border-white/5 text-xl opacity-80">
              📅
           </div>
           <div>
             <h2 className="text-xl font-bold text-white tracking-tight">Review for {formatDateRange()}</h2>
             <p className="text-[#A39D99] text-sm mt-0.5">Generated: {new Date(review.generatedAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "numeric" })}</p>
           </div>
        </div>
        <div className="px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-[11px] font-bold text-white tracking-wider uppercase flex items-center gap-2">
           <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse" />
           COMPLETE
        </div>
      </div>

      {/* Primary Recommendation */}
      <div className="relative overflow-hidden rounded-[24px] p-8 sm:p-10 border border-white/5 shadow-md flex items-start sm:items-center gap-6 bg-gradient-to-br from-[#241F1C] to-[#1A1715]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(255,138,42,0.06)_0%,transparent_60%)] pointer-events-none" />
        
        <div className={`w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 flex items-center justify-center text-3xl font-bold rounded-full bg-gradient-to-b from-[#2A2623] to-[#201C1A] border border-white/5 shadow-[0_0_20px_rgba(255,138,42,0.15)] ${recColor} relative z-10`}>
          ⭐
        </div>
        <div className="relative z-10 flex-1">
          <div className="text-[10px] font-bold tracking-widest uppercase text-[#FF8A2A] mb-1.5">Primary Recommendation</div>
          <h3 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2 capitalize tracking-tight drop-shadow-sm">
            {recommendation.type.replace(/_/g, " ")}
          </h3>
          <p className="text-[#A39D99] font-medium leading-relaxed max-w-2xl text-sm sm:text-base">{recommendation.message}</p>
        </div>
      </div>

      {/* Grid of Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Workouts */}
        <div className="bg-[#1D1A18] rounded-[20px] p-6 sm:p-8 border border-white/5 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#2A2623] border border-white/5 shadow-inner">
               🏃
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">Workouts</h3>
          </div>
          {!workouts.dataAvailable ? (
            <p className="text-[#A39D99] italic text-sm">No eligible workouts this week.</p>
          ) : (
            <div className="space-y-5">
              <div className="flex justify-between items-end border-b border-white/5 pb-4">
                <span className="text-[#A39D99] text-sm font-medium">Strict Adherence</span>
                <span className="text-3xl font-black text-white tracking-tight">{workouts.strictAdherencePct}%</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-[#A39D99] text-sm font-medium">Execution Score</span>
                <span className="text-xl font-bold text-white">{workouts.executionScorePct}%</span>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/5 text-sm">
                <div className="text-center bg-white/5 rounded-xl py-2 border border-white/5">
                  <div className="text-white font-semibold">{workouts.completedDays}</div>
                  <div className="text-[#A39D99] text-[10px] uppercase font-bold tracking-wider mt-0.5">Full</div>
                </div>
                <div className="text-center bg-white/5 rounded-xl py-2 border border-white/5">
                  <div className="text-white font-semibold">{workouts.partialDays}</div>
                  <div className="text-[#A39D99] text-[10px] uppercase font-bold tracking-wider mt-0.5">Partial</div>
                </div>
                <div className="text-center bg-white/5 rounded-xl py-2 border border-white/5">
                  <div className="text-white font-semibold">{workouts.skippedDays + workouts.missedDays}</div>
                  <div className="text-[#A39D99] text-[10px] uppercase font-bold tracking-wider mt-0.5">Missed</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Nutrition */}
        <div className="bg-[#1D1A18] rounded-[20px] p-6 sm:p-8 border border-white/5 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#2A2623] border border-white/5 shadow-inner">
               🍎
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">Nutrition</h3>
          </div>
          {!nutrition.dataAvailable ? (
            <p className="text-[#A39D99] italic text-sm">No food logged this week.</p>
          ) : (
            <div className="space-y-5">
              <div className="flex justify-between items-end border-b border-white/5 pb-4">
                <span className="text-[#A39D99] text-sm font-medium">Calorie Target Hits</span>
                <span className="text-3xl font-black text-white tracking-tight">
                  {nutrition.daysWithinTargetRange} <span className="text-lg text-[#A39D99] font-medium">/ {nutrition.loggedDays}</span>
                </span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-[#A39D99] text-sm font-medium">Protein Adherence</span>
                <span className="text-xl font-bold text-white">{nutrition.proteinAdherencePct}%</span>
              </div>
              <div className="mt-4 pt-4 border-t border-white/5 text-sm flex justify-between items-center">
                <span className="text-[#A39D99] font-medium">Avg Calories</span>
                <span className="text-white font-semibold bg-white/5 px-3 py-1 rounded-lg border border-white/5">{nutrition.avgDailyCalories} kcal</span>
              </div>
            </div>
          )}
        </div>

        {/* Weight Trend */}
        <div className="bg-[#1D1A18] rounded-[20px] p-6 sm:p-8 border border-white/5 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#2A2623] border border-white/5 shadow-inner">
               ⚖️
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">Weight Trend</h3>
          </div>
          {!weight.dataAvailable ? (
            <p className="text-[#A39D99] italic text-sm">No weight logged this week.</p>
          ) : (
            <div className="space-y-5">
              <div className="flex justify-between items-end border-b border-white/5 pb-4">
                <span className="text-[#A39D99] text-sm font-medium">This Week's Avg</span>
                <span className="text-3xl font-black text-white tracking-tight">{weight.weeklyAverage} kg</span>
              </div>
              <div className="mt-4 pt-4 border-t border-white/5 text-sm flex justify-between items-center">
                <span className="text-[#A39D99] font-medium">Trend</span>
                <span className="text-white font-semibold capitalize bg-white/5 px-3 py-1 rounded-lg border border-white/5">
                  {weight.trend.replace("_", " ")} {weight.deltaFromPreviousWeek ? `(${weight.deltaFromPreviousWeek > 0 ? '+' : ''}${weight.deltaFromPreviousWeek} kg)` : ''}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Vision Trainer */}
        <div className="bg-[#1D1A18] rounded-[20px] p-6 sm:p-8 border border-white/5 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#2A2623] border border-white/5 shadow-inner">
               📷
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">Vision Form</h3>
          </div>
          {!vision.dataAvailable ? (
            <p className="text-[#A39D99] italic text-sm">No AI Vision sessions completed.</p>
          ) : (
            <div className="space-y-5">
              <div className="flex justify-between items-end border-b border-white/5 pb-4">
                <span className="text-[#A39D99] text-sm font-medium">Avg Form Accuracy</span>
                <span className="text-3xl font-black text-white tracking-tight">
                  {vision.avgFormAccuracy !== null ? `${vision.avgFormAccuracy}%` : 'N/A'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-white/5 text-sm">
                <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                  <div className="text-[#A39D99] text-[10px] uppercase font-bold tracking-wider mb-1">Strongest</div>
                  <div className="text-white font-semibold capitalize truncate">{vision.strongestExercise?.replace(/_/g, " ") || "-"}</div>
                </div>
                <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                  <div className="text-[#A39D99] text-[10px] uppercase font-bold tracking-wider mb-1">Needs Focus</div>
                  <div className="text-white font-semibold capitalize truncate">{vision.needsAttentionExercise?.replace(/_/g, " ") || "-"}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Active Calories */}
        <div className="bg-[#1D1A18] rounded-[20px] p-6 sm:p-8 border border-white/5 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#2A2623] border border-white/5 shadow-inner">
               🔥
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">Active Calories</h3>
          </div>
          {!activeCalories?.dataAvailable ? (
            <p className="text-[#A39D99] italic text-sm">No activity logged this week.</p>
          ) : (
            <div className="space-y-5">
              <div className="flex justify-between items-end border-b border-white/5 pb-4">
                <span className="text-[#A39D99] text-sm font-medium">Adherence</span>
                <span className="text-3xl font-black text-white tracking-tight">
                  {activeCalories.adherencePct}%
                </span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-[#A39D99] text-sm font-medium">Weekly Burned</span>
                <span className="text-xl font-bold text-white">{activeCalories.actualWeeklyBurned} kcal</span>
              </div>
              <div className="mt-4 pt-4 border-t border-white/5 text-sm flex justify-between items-center">
                <span className="text-[#A39D99] font-medium">Weekly Target</span>
                <span className="text-white font-semibold bg-white/5 px-3 py-1 rounded-lg border border-white/5">{activeCalories.plannedWeeklyTarget} kcal</span>
              </div>
            </div>
          )}
        </div>

        {/* Goal Progress */}
        <div className="bg-[#1D1A18] rounded-[20px] p-6 sm:p-8 border border-white/5 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#2A2623] border border-white/5 shadow-inner">
               🎯
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">Goal Progress</h3>
          </div>
          {!goalProgress?.dataAvailable ? (
            <p className="text-[#A39D99] italic text-sm">No goal timeline available.</p>
          ) : (
            <div className="space-y-5">
              <div className="flex justify-between items-end border-b border-white/5 pb-4">
                <span className="text-[#A39D99] text-sm font-medium">Est. Remaining</span>
                <span className="text-3xl font-black text-white tracking-tight">
                  {goalProgress.estimatedWeeksRemaining != null ? `~${goalProgress.estimatedWeeksRemaining}w` : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-[#A39D99] text-sm font-medium">Status</span>
                <span className="text-sm font-bold text-white uppercase tracking-wider bg-white/5 px-3 py-1 rounded-lg border border-white/5">
                  {goalProgress.progressStatus.replace(/_/g, " ")}
                </span>
              </div>
              <div className="mt-4 pt-4 border-t border-white/5 text-sm flex justify-between items-center">
                <span className="text-[#A39D99] font-medium">Current Target</span>
                <span className="text-white font-semibold">{goalProgress.targetWeightKg} kg</span>
              </div>
            </div>
          )}
        </div>

        {/* AI Coach Interleaved Slot */}
        {aiCoachSlot}

      </div>
    </div>
  );
}
