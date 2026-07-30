import React from "react";
import { IconWorkout, IconFood, IconVision, IconInsights } from "./Icons";

export default function InsightCard({ title, message, type = "general" }) {
  const isWorkout = type.toLowerCase().includes("workout") || type.toLowerCase().includes("activity");
  const isNutrition = type.toLowerCase().includes("calorie") || type.toLowerCase().includes("food") || type.toLowerCase().includes("nutrition");
  const isWeight = type.toLowerCase().includes("weight") || type.toLowerCase().includes("trend");
  const isVision = type.toLowerCase().includes("vision") || type.toLowerCase().includes("form");

  let theme = {
    color: "text-ft-ember", bg: "bg-ft-ember/10", border: "border-ft-ember/20",
    label: "General Pattern", Icon: IconInsights,
  };

  if (isVision) {
    theme = { color: "text-ft-gold", bg: "bg-ft-gold/10", border: "border-ft-gold/20", label: "AI Vision Insight", Icon: IconVision };
  } else if (isWorkout) {
    theme = { color: "text-ft-ember", bg: "bg-ft-ember/10", border: "border-ft-ember/20", label: "Workout Insight", Icon: IconWorkout };
  } else if (isNutrition) {
    theme = { color: "text-ft-gold", bg: "bg-ft-gold/10", border: "border-ft-gold/20", label: "Nutrition Insight", Icon: IconFood };
  } else if (isWeight) {
    theme = { color: "text-ft-green", bg: "bg-ft-green/10", border: "border-ft-green/20", label: "Weight Trend", Icon: IconInsights };
  }

  // Priority heuristic from words in message
  let priorityDot = "bg-ft-faint";
  let priorityText = "Neutral";
  const msgL = (message || "").toLowerCase();
  if (msgL.includes("excellent") || msgL.includes("consistent") || msgL.includes("decreased") || msgL.includes("on track") || msgL.includes("achieve")) {
    priorityDot = "bg-ft-green";
    priorityText = "Positive";
  } else if (msgL.includes("missed") || msgL.includes("warning") || msgL.includes("careful") || msgL.includes("try to")) {
    priorityDot = "bg-ft-gold";
    priorityText = "Attention";
  }

  return (
    <div className="rounded-ft-lg border border-ft-line bg-ft-surface shadow-ft-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-ft flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${theme.bg} ${theme.border} ${theme.color}`}>
            <theme.Icon className="w-4 h-4" />
          </div>
          <div className={`text-[11px] font-semibold uppercase tracking-wider font-mono ${theme.color}`}>{theme.label}</div>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-ft-surface-2 border border-ft-line">
          <span className={`w-1.5 h-1.5 rounded-full ${priorityDot}`} />
          <span className="text-[10px] uppercase font-semibold text-ft-faint tracking-wider font-mono">{priorityText}</span>
        </div>
      </div>

      <div className="flex-1">
        <div className="font-display text-base font-bold text-ft-text tracking-tight mb-2 leading-snug">{title}</div>
        <p className="text-sm text-ft-muted leading-relaxed">{message}</p>
      </div>
    </div>
  );
}
