import React from 'react';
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

export default function WeeklyActivityChart() {

    // Static dummy data for the visual redesign demonstration (would typically be fetched from the API)
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dataVals = [0, 320, 0, 410, 200, 500, 0];

    const data = {
        labels,
        datasets: [
            {
                data: dataVals,
                backgroundColor: (context) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
                    gradient.addColorStop(0, '#ff6a39'); // neon-blue
                    gradient.addColorStop(1, 'rgba(79, 209, 255, 0.1)');
                    return gradient;
                },
                borderRadius: 6,
                borderWidth: 0,
                barThickness: 16,
                hoverBackgroundColor: '#38e0a3' // neon-green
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
                ticks: { display: false } // Hide Y axis numbers for a cleaner look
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
                 <Bar options={options} data={data} />
             </div>
        </div>
    );
}
