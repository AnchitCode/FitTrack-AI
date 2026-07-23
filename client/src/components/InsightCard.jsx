import React from "react";
import { IconWorkout, IconFood, IconVision } from "./Icons";

export default function InsightCard({ title, message, type = "general" }) {
  // Determine Theme by Type match string (simple heuristic parsing since it's an AI string output)
  const isWorkout = type.toLowerCase().includes("workout") || type.toLowerCase().includes("activity");
  const isNutrition = type.toLowerCase().includes("calorie") || type.toLowerCase().includes("food") || type.toLowerCase().includes("nutrition");
  const isWeight = type.toLowerCase().includes("weight") || type.toLowerCase().includes("trend");
  const isVision = type.toLowerCase().includes("vision") || type.toLowerCase().includes("form");

  // Set default palette to Blue (General)
  let theme = {
      color: "text-neon-blue",
      bg: "bg-neon-blue/10",
      border: "border-neon-blue/30",
      shadow: "hover:shadow-glowBlue",
      label: "General Pattern",
  };

  if (isVision) {
      theme = { color: "text-neon-purple", bg: "bg-neon-purple/10", border: "border-neon-purple/40", shadow: "hover:shadow-glowPurple", label: "AI Vision Insight" };
  } else if (isWorkout) {
      theme = { color: "text-neon-blue", bg: "bg-neon-blue/10", border: "border-neon-blue/40", shadow: "hover:shadow-glowBlue", label: "Workout Insight" };
  } else if (isNutrition) {
      theme = { color: "text-neon-orange", bg: "bg-neon-orange/10", border: "border-neon-orange/40", shadow: "hover:shadow-glowOrange", label: "Nutrition Insight" };
  } else if (isWeight) {
      theme = { color: "text-neon-green", bg: "bg-neon-green/10", border: "border-neon-green/40", shadow: "hover:shadow-glowGreen", label: "Weight Trend" };
  }

  // Assign Priority heuristic from words present in message.
  let priorityDot = "bg-slate-500";
  let priorityText = "Neutral Observation";
  const msgL = message.toLowerCase();
  if (msgL.includes("excellent") || msgL.includes("consistent") || msgL.includes("decreased") || msgL.includes("on track") || msgL.includes("achieve")) {
      priorityDot = "bg-neon-green shadow-glowGreen";
      priorityText = "Positive Trajectory";
  } else if (msgL.includes("missed") || msgL.includes("warning") || msgL.includes("careful") || msgL.includes("try to")) {
      priorityDot = "bg-neon-orange shadow-glowOrange";
      priorityText = "Needs Attention";
  }

  return (
    <div className={`group relative glass-strong rounded-3xl p-6 transition-all duration-300 border border-slate-700 hover:-translate-y-1 ${theme.shadow} flex flex-col h-full`}>
       {/* Ambient Backlight */}
       <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl -z-10 transition-colors duration-500 opacity-20 group-hover:opacity-40 ${theme.bg.split('/')[0]}`} />

       <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
             <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${theme.bg} ${theme.border} ${theme.color}`}>
                 {isVision ? <IconVision /> : isWorkout ? <IconWorkout /> : isNutrition ? <IconFood /> : <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
             </div>
             <div className={`text-xs font-bold uppercase tracking-widest ${theme.color}`}>{theme.label}</div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/60 border border-slate-700/50">
             <span className={`w-1.5 h-1.5 rounded-full ${priorityDot}`} />
             <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">{priorityText}</span>
          </div>
       </div>

       <div className="flex-1">
          <div className="text-xl font-extrabold text-white tracking-tight mb-2 leading-tight">{title}</div>
          <p className="text-sm font-medium text-slate-400 leading-relaxed mb-4">{message}</p>
       </div>

       {/* Mini Data Graphic (Decorative indicator to enforce data-driven feel) */}
       <div className="mt-auto pt-4 border-t border-slate-800 flex items-center gap-1">
          {Array.from({ length: 7 }).map((_, i) => (
             <div key={i} className={`h-1.5 flex-1 rounded-full ${i < 5 ? theme.bg.split('/')[0] : 'bg-slate-800'}`} style={{ opacity: i < 5 ? 1 : 0.4 }} />
          ))}
       </div>
    </div>
  );
}
