import React, { useEffect, useState } from "react";
import { IconFood, IconFire } from "./Icons";

const IconCarbs = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M8 7v-2a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

const IconFat = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
    <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
  </svg>
);

function HorizontalMetricCard({ value, target, label, unit, icon, color, colorEnd }) {
  const pct = target > 0 ? Math.max(0, Math.min(100, Math.round((value / target) * 100) || 0)) : 0;
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);
  
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;
  const gradId = `grad-${label.replace(/\s+/g, '-')}`;

  return (
    <div 
      className="relative rounded-[20px] border border-ft-line bg-ft-surface p-5 flex flex-col gap-5 transition-all duration-300 hover:-translate-y-1 hover:border-ft-line/80 shadow-ft-card"
      style={{ 
        '--metric-color': color, 
        '--metric-color-end': colorEnd || color 
      }}
    >
      {/* Top Section */}
      <div className="flex items-center gap-5">
        
        {/* Ring */}
        <div className="relative w-[68px] h-[68px] shrink-0">
          <svg className="w-full h-full -rotate-90 transform drop-shadow-[0_0_8px_var(--metric-color)]" viewBox="0 0 64 64">
            <defs>
              <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--metric-color)" />
                <stop offset="100%" stopColor="var(--metric-color-end)" />
              </linearGradient>
            </defs>
            <circle stroke="var(--surface-2)" strokeWidth="4.5" fill="transparent" r={radius} cx="32" cy="32" />
            <circle 
              stroke={`url(#${gradId})`}
              strokeWidth="4.5" 
              strokeLinecap="round" 
              fill="transparent" 
              r={radius} 
              cx="32" 
              cy="32" 
              style={{ 
                strokeDasharray: circumference, 
                strokeDashoffset: mounted ? offset : circumference,
                transition: "stroke-dashoffset 1s ease-out"
              }} 
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-display text-[15px] font-bold tracking-tight text-ft-text">{mounted ? pct : 0}%</span>
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
             <div style={{ color: "var(--metric-color)", filter: "drop-shadow(0 0 8px var(--metric-color))" }}>
                {icon}
             </div>
             <span className="text-[10px] font-bold uppercase tracking-wider text-ft-muted truncate">{label}</span>
          </div>
          <div className="font-display text-[22px] font-bold text-ft-text tabular-nums flex items-baseline gap-1 leading-none">
            {value.toLocaleString()} <span className="text-xs font-semibold text-ft-muted font-sans">{unit}</span>
          </div>
          <div className="text-[11px] font-medium text-ft-faint mt-1.5">
            of {target > 0 ? target.toLocaleString() : "—"} {unit}
          </div>
        </div>
      </div>

      {/* Bottom Progress Bar */}
      <div className="h-1.5 w-full bg-ft-surface-2 rounded-full overflow-hidden">
        <div 
          className="h-full rounded-full transition-all duration-1000 ease-out" 
          style={{ 
            width: `${mounted ? pct : 0}%`, 
            background: "linear-gradient(to right, var(--metric-color), var(--metric-color-end))" 
          }} 
        />
      </div>
    </div>
  );
}

export default function NutritionOverviewCard({ calories, protein, carbs, fat, targets = {} }) {
  const tCal = targets?.targetCalories || 0;
  const tPro = targets?.proteinG || 0;
  const tCarb = targets?.carbsG || 0;
  const tFat = targets?.fatG || 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <HorizontalMetricCard
        value={calories}
        target={tCal}
        label="Calories"
        unit="kcal"
        color="var(--ember)"
        colorEnd="var(--gold)"
        icon={<IconFire className="w-4 h-4" />}
      />
      <HorizontalMetricCard
        value={protein}
        target={tPro}
        label="Protein"
        unit="g"
        color="var(--green)"
        icon={<IconFood className="w-4 h-4" />}
      />
      <HorizontalMetricCard
        value={carbs}
        target={tCarb}
        label="Carbs"
        unit="g"
        color="var(--gold)"
        icon={<IconCarbs />}
      />
      <HorizontalMetricCard
        value={fat}
        target={tFat}
        label="Fat"
        unit="g"
        color="var(--red)"
        icon={<IconFat />}
      />
    </div>
  );
}
