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
                    gradient.addColorStop(0, '#4FD1FF'); // neon-blue
                    gradient.addColorStop(1, 'rgba(79, 209, 255, 0.1)');
                    return gradient;
                },
                borderRadius: 6,
                borderWidth: 0,
                barThickness: 16,
                hoverBackgroundColor: '#22C55E' // neon-green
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
                bodyColor: '#4FD1FF',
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
        <div className="glass-strong rounded-3xl p-6 h-64 mt-6">
             <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Workout Activity (Last 7 Days)</div>
             <div className="relative h-44 w-full">
                 <Bar options={options} data={data} />
             </div>
        </div>
    );
}
