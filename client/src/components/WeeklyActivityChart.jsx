import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip
);

/**
 * WeeklyActivityChart — displays actual workout activity (calories burned)
 * for each of the last 7 calendar days (Mon–Sun of current week).
 *
 * @param {{ logs: Array<{ date: string, caloriesBurned: number }> }} props
 */
export default function WeeklyActivityChart({ logs = [] }) {

    // Build a map of day-of-week → total calories from real log data
    const dayData = useMemo(() => {
        const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const totals = [0, 0, 0, 0, 0, 0, 0]; // Mon=0 ... Sun=6

        for (const log of logs) {
            if (!log.date) continue;
            const d = new Date(log.date);
            // JS getDay(): 0=Sun, 1=Mon ... 6=Sat → remap to Mon=0 ... Sun=6
            const jsDay = d.getDay();
            const idx = jsDay === 0 ? 6 : jsDay - 1;
            totals[idx] += log.caloriesBurned || 0;
        }

        return { labels: DAY_LABELS, values: totals };
    }, [logs]);

    const hasData = dayData.values.some(v => v > 0);

    const data = {
        labels: dayData.labels,
        datasets: [
            {
                data: dayData.values,
                backgroundColor: (context) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
                    gradient.addColorStop(0, '#ff6a39');
                    gradient.addColorStop(1, 'rgba(79, 209, 255, 0.1)');
                    return gradient;
                },
                borderRadius: 6,
                borderWidth: 0,
                barThickness: 16,
                hoverBackgroundColor: '#38e0a3'
            }
        ]
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: 'rgba(11, 15, 26, 0.95)',
                titleColor: '#fff',
                bodyColor: '#ff6a39',
                bodyFont: { weight: 'bold', size: 14 },
                padding: 12,
                cornerRadius: 8,
                displayColors: false,
                callbacks: {
                    label: function(context) {
                        return `${context.parsed.y} kcal`;
                    }
                }
            }
        },
        scales: {
            x: {
                grid: { display: false, drawBorder: false },
                ticks: { color: '#94a3b8', font: { family: 'Inter', size: 11, weight: '600' } }
            },
            y: {
                grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false },
                ticks: { display: false }
            }
        },
        animation: {
            duration: 2000,
            easing: 'easeOutQuart'
        }
    };

    return (
        <div className="rounded-ft-lg border border-ft-line bg-ft-surface p-6 h-64 mt-6">
             <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-4">Workout Activity (Last 7 Days)</div>
             <div className="relative h-44 w-full">
                 {hasData ? (
                     <Bar options={options} data={data} />
                 ) : (
                     <div className="flex items-center justify-center h-full text-sm text-ft-faint font-medium">
                         No workout activity logged this week yet.
                     </div>
                 )}
             </div>
        </div>
    );
}
