import React from "react";

const STEPS = [
  { key: "goal", label: "Goal", icon: "🎯" },
  { key: "basic_info", label: "Body", icon: "📏" },
  { key: "lifestyle", label: "Lifestyle", icon: "🏃" },
  { key: "health", label: "Health", icon: "❤️" },
  { key: "review", label: "Review", icon: "✅" },
];

export default function StepIndicator({ currentIndex }) {
  return (
    <div className="flex items-center justify-center gap-1 sm:gap-2 mb-8">
      {STEPS.map((step, idx) => {
        const isActive = idx === currentIndex;
        const isDone = idx < currentIndex;

        return (
          <React.Fragment key={step.key}>
            {idx > 0 && (
              <div
                className={`hidden sm:block h-0.5 w-6 md:w-10 rounded-full transition-colors duration-300 ${
                  isDone ? "bg-ft-ember" : "bg-ft-surface-3"
                }`}
              />
            )}
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl text-base transition-all duration-300 ${
                  isActive
                    ? "bg-ft-ember/20 ring-2 ring-ft-ember shadow-ft-glow-ember scale-110"
                    : isDone
                    ? "bg-ft-green/20 ring-1 ring-ft-green/40"
                    : "bg-ft-surface-2/50 ring-1 ring-white/10"
                }`}
              >
                {isDone ? (
                  <svg className="w-4 h-4 text-ft-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <span className={isActive ? "" : "opacity-50"}>{step.icon}</span>
                )}
              </div>
              <span
                className={`text-[10px] font-bold uppercase tracking-wider transition-colors ${
                  isActive ? "text-ft-ember" : isDone ? "text-ft-green/70" : "text-ft-faint"
                }`}
              >
                {step.label}
              </span>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
}
