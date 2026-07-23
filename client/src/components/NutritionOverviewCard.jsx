import React from "react";
import ProgressRing from "./ProgressRing";

export default function NutritionOverviewCard({ calories, protein, carbs, fat, targets = {} }) {
  const tCal = targets.calories || 2000;
  const tPro = targets.protein || 120;
  const tCarb = targets.carbs || 250;
  const tFat = targets.fat || 70;

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <ProgressRing
        value={Math.round((calories / tCal) * 100) || 0}
        label="Calories"
        sublabel={`${calories} / ${tCal} kcal`}
        tone="cyan"
      />
      <ProgressRing
        value={Math.round((protein / tPro) * 100) || 0}
        label="Protein"
        sublabel={`${protein}g / ${tPro}g`}
        tone="purple"
      />
      <ProgressRing
        value={Math.round((carbs / tCarb) * 100) || 0}
        label="Carbs"
        sublabel={`${carbs}g / ${tCarb}g`}
        tone="orange"
      />
      <ProgressRing
        value={Math.round((fat / tFat) * 100) || 0}
        label="Fat"
        sublabel={`${fat}g / ${tFat}g`}
        tone="emerald"
      />
    </div>
  );
}
