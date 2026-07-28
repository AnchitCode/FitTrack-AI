import React from "react";

function parseLocalDate(dateStr) {
  if (!dateStr) return new Date();
  const [y, m, d] = dateStr.split("-");
  return new Date(y, m - 1, d);
}

export default function WeeklyReviewCard({ review }) {
  if (!review) return null;

  const { nutrition, workouts, weight, vision, recommendation } = review;
  const startDate = parseLocalDate(review.weekStart);
  const endDate = parseLocalDate(review.weekEnd);

  const formatDateRange = () => {
    return `${startDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${endDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
  };

  const recColor = recommendation.type === "keep_plan" ? "text-ft-green" : "text-ft-gold";
  const recBg = recommendation.type === "keep_plan" ? "bg-ft-green/10" : "bg-ft-gold/10";
  const RecIcon = recommendation.type === "keep_plan" ? "✓" : "!";

  return (
    <div className="space-y-6">
      {/* Date Header */}
      <div className="bg-ft-surface-2/80 backdrop-blur-md rounded-2xl p-6 border border-ft-line/50">
        <h2 className="text-xl font-bold text-ft-text">Review for {formatDateRange()}</h2>
        <p className="text-ft-muted mt-1">Generated: {new Date(review.generatedAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "numeric" })}</p>
      </div>

      {/* Primary Recommendation */}
      <div className={`rounded-2xl p-6 border border-ft-line/50 flex items-start space-x-4 ${recBg}`}>
        <div className={`w-12 h-12 flex-shrink-0 flex items-center justify-center text-2xl font-bold rounded-xl bg-ft-surface/50 ${recColor}`}>
          {RecIcon}
        </div>
        <div>
          <h3 className="text-lg font-bold text-ft-text mb-1 capitalize">
            {recommendation.type.replace(/_/g, " ")}
          </h3>
          <p className="text-ft-muted">{recommendation.message}</p>
        </div>
      </div>

      {/* Grid of Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Workouts */}
        <div className="bg-ft-surface-2/80 backdrop-blur-md rounded-2xl p-6 border border-ft-line/50">
          <div className="flex items-center space-x-2 mb-4">
            <span className="text-xl">🏃</span>
            <h3 className="text-lg font-bold text-ft-text">Workouts</h3>
          </div>
          {!workouts.dataAvailable ? (
            <p className="text-ft-muted italic">No eligible workouts this week.</p>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-ft-muted">Strict Adherence</span>
                <span className="text-3xl font-black text-ft-text">{workouts.strictAdherencePct}%</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-ft-muted">Execution Score</span>
                <span className="text-xl font-bold text-ft-green">{workouts.executionScorePct}%</span>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-ft-line/50 text-sm">
                <div className="text-center">
                  <div className="text-ft-muted">Completed</div>
                  <div className="text-ft-text font-semibold">{workouts.completedDays}</div>
                </div>
                <div className="text-center">
                  <div className="text-ft-muted">Partial</div>
                  <div className="text-ft-text font-semibold">{workouts.partialDays}</div>
                </div>
                <div className="text-center">
                  <div className="text-ft-muted">Skipped/Missed</div>
                  <div className="text-ft-text font-semibold">{workouts.skippedDays + workouts.missedDays}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Nutrition */}
        <div className="bg-ft-surface-2/80 backdrop-blur-md rounded-2xl p-6 border border-ft-line/50">
          <div className="flex items-center space-x-2 mb-4">
            <span className="text-xl">🍎</span>
            <h3 className="text-lg font-bold text-ft-text">Nutrition</h3>
          </div>
          {!nutrition.dataAvailable ? (
            <p className="text-ft-muted italic">No food logged this week.</p>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-ft-muted">Days in Calorie Range</span>
                <span className="text-2xl font-bold text-ft-text">
                  {nutrition.daysWithinTargetRange} / {nutrition.loggedDays}
                </span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-ft-muted">Protein Adherence</span>
                <span className="text-xl font-bold text-ft-green">{nutrition.proteinAdherencePct}%</span>
              </div>
              <div className="mt-4 pt-4 border-t border-ft-line/50 text-sm flex justify-between">
                <span className="text-ft-muted">Avg Calories</span>
                <span className="text-ft-text font-semibold">{nutrition.avgDailyCalories} kcal</span>
              </div>
            </div>
          )}
        </div>

        {/* Weight Trend */}
        <div className="bg-ft-surface-2/80 backdrop-blur-md rounded-2xl p-6 border border-ft-line/50">
          <div className="flex items-center space-x-2 mb-4">
            <span className="text-xl">⚖️</span>
            <h3 className="text-lg font-bold text-ft-text">Weight Trend</h3>
          </div>
          {!weight.dataAvailable ? (
            <p className="text-ft-muted italic">No weight logged this week.</p>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-ft-muted">This Week's Avg</span>
                <span className="text-3xl font-black text-ft-text">{weight.weeklyAverage} kg</span>
              </div>
              <div className="mt-4 pt-4 border-t border-ft-line/50 text-sm flex justify-between">
                <span className="text-ft-muted">Trend</span>
                <span className="text-ft-text font-semibold capitalize">
                  {weight.trend.replace("_", " ")} {weight.deltaFromPreviousWeek ? `(${weight.deltaFromPreviousWeek > 0 ? '+' : ''}${weight.deltaFromPreviousWeek} kg)` : ''}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Vision Trainer */}
        <div className="bg-ft-surface-2/80 backdrop-blur-md rounded-2xl p-6 border border-ft-line/50">
          <div className="flex items-center space-x-2 mb-4">
            <span className="text-xl">📷</span>
            <h3 className="text-lg font-bold text-ft-text">Vision Form</h3>
          </div>
          {!vision.dataAvailable ? (
            <p className="text-ft-muted italic">No AI Vision sessions completed.</p>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-ft-muted">Avg Form Accuracy</span>
                <span className="text-3xl font-black text-ft-text">
                  {vision.avgFormAccuracy !== null ? `${vision.avgFormAccuracy}%` : 'N/A'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-ft-line/50 text-sm">
                <div>
                  <div className="text-ft-muted">Strongest</div>
                  <div className="text-ft-text font-semibold capitalize">{vision.strongestExercise?.replace(/_/g, " ") || "-"}</div>
                </div>
                <div>
                  <div className="text-ft-muted">Needs Focus</div>
                  <div className="text-ft-text font-semibold capitalize">{vision.needsAttentionExercise?.replace(/_/g, " ") || "-"}</div>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
