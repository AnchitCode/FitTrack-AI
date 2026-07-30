import React from 'react';
import { IconWorkout, IconFood } from './Icons';

export default function InsightHighlightCard({ title, message, type = "general" }) {

  let theme = {
      color: "text-ft-ember",
      bg: "bg-ft-ember/10",
      border: "border-ft-ember/30",
      shadow: "hover:shadow-[0_0_30px_rgba(255,106,57,0.2)]",
      gradient: "from-ft-ember/20",
      label: "Critical Insight",
  };

  const isWorkout = type.toLowerCase().includes("workout") || type.toLowerCase().includes("activity");
  const isNutrition = type.toLowerCase().includes("calorie") || type.toLowerCase().includes("food") || type.toLowerCase().includes("nutrition");
  const isWeight = type.toLowerCase().includes("weight") || type.toLowerCase().includes("trend");

  if (isWorkout) {
      theme = { color: "text-ft-ember", bg: "bg-ft-ember/10", border: "border-ft-ember/40", shadow: "hover:shadow-[0_0_30px_rgba(255,106,57,0.2)]", gradient: "from-ft-ember/20", label: "Workout Velocity" };
  } else if (isNutrition) {
      theme = { color: "text-ft-gold", bg: "bg-ft-gold/10", border: "border-ft-gold/40", shadow: "hover:shadow-[0_0_30px_rgba(245,166,35,0.2)]", gradient: "from-ft-gold/20", label: "Nutrition Trajectory" };
  } else if (isWeight) {
      theme = { color: "text-ft-green", bg: "bg-ft-green/10", border: "border-ft-green/40", shadow: "hover:shadow-[0_0_30px_rgba(56,224,163,0.2)]", gradient: "from-ft-green/20", label: "Weight Shift" };
  }

  return (
    <div className={`group relative rounded-[24px] border border-ft-line bg-ft-surface p-8 transition-all duration-300 border ${theme.border} ${theme.shadow} col-span-1 lg:col-span-2 overflow-hidden flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 bg-gradient-to-br ${theme.gradient} to-ft-surface`}>
       
       {/* Dynamic Background Image */}
       <div className="absolute inset-0 z-0 pointer-events-none">
           {isWorkout && (
               <img 
                 src="/assets/workout-consistency-bg.png" 
                 alt="Workout Insight" 
                 className="absolute inset-y-0 right-0 h-full w-full md:w-[65%] object-cover opacity-90 group-hover:scale-105 transition-transform duration-1000" 
                 style={{ objectPosition: "center right" }}
               />
           )}
           {/* Text protection gradient */}
           <div className="absolute inset-0 bg-gradient-to-r from-ft-surface via-ft-surface/95 to-transparent" />
           <div className="absolute top-1/2 right-1/4 w-64 h-64 rounded-full blur-[80px] transition-colors duration-500 opacity-20 group-hover:opacity-40 mix-blend-screen bg-white" />
       </div>

       <div className="relative z-10 flex-1 w-full max-w-2xl">
          <div className="flex items-center gap-3 mb-4">
             <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ft-surface border border-ft-line shadow-sm">
               <span className="w-2 h-2 rounded-full bg-white shadow-[0_0_8px_white] animate-pulse" />
               <span className="text-[10px] uppercase font-bold text-ft-text tracking-widest">AI Top Highlight</span>
             </div>
             <div className={`text-xs font-bold uppercase tracking-widest hidden sm:block ${theme.color}`}>{theme.label}</div>
          </div>

          <h2 className="text-3xl sm:text-4xl font-display font-bold text-ft-text tracking-tight mb-3 leading-tight drop-shadow-md">{title}</h2>
          <p className="text-base font-medium text-ft-muted leading-relaxed max-w-xl">{message}</p>
       </div>

       {/* Decorative Side Graphic for non-workout insights */}
       {!isWorkout && (
         <div className="w-full lg:w-48 shrink-0 flex flex-col gap-2 relative z-10">
             <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border mb-2 ${theme.bg} ${theme.border} ${theme.color}`}>
                 {isNutrition ? <IconFood className="w-8 h-8" /> : <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
             </div>
             <div className="grid grid-cols-4 gap-2">
                <div className="h-2 rounded-full bg-white/40" />
                <div className="h-2 rounded-full bg-white/60 col-span-2" />
                <div className="h-2 rounded-full bg-white/20" />
                <div className="h-2 rounded-full bg-white/80 col-span-3" />
                <div className="h-2 rounded-full bg-white/40" />
             </div>
         </div>
       )}
    </div>
  );
}
