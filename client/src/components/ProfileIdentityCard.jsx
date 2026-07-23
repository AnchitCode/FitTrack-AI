import React from 'react';

export default function ProfileIdentityCard({ name, email, joinDate }) {

    // Generate an avatar initial
    const initial = name ? name.charAt(0).toUpperCase() : "U";

    return (
        <div className="group relative glass-strong rounded-3xl p-8 border border-slate-700 hover:border-slate-600 transition-colors flex flex-col items-center text-center">

            {/* Decorative Glow */}
            <div className="absolute top-12 left-1/2 -translate-x-1/2 w-32 h-32 bg-neon-blue/20 rounded-full blur-3xl -z-10 group-hover:bg-neon-blue/30 transition-colors duration-500" />

            {/* Avatar Ring */}
            <div className="relative mb-6">
                <div className="w-28 h-28 rounded-full bg-gradient-to-br from-neon-blue to-neon-purple p-1 shadow-glowBlue transition-transform duration-500 group-hover:scale-105">
                    <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center border-4 border-slate-900">
                        <span className="text-4xl font-extrabold text-white">{initial}</span>
                    </div>
                </div>
                {/* Online Indicator */}
                <div className="absolute bottom-2 right-2 w-5 h-5 rounded-full border-4 border-slate-900 bg-neon-green shadow-glowGreen" title="Online" />
            </div>

            <h2 className="text-2xl font-extrabold text-white tracking-tight mb-1">{name || "Fitness User"}</h2>
            <div className="text-sm font-medium text-neon-blue tracking-wide mb-4">{email || "No email provided"}</div>

            <div className="inline-flex flex-col items-center gap-1 mt-2">
                <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Account Status</div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-bold uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Active Member
                </div>
            </div>

            <div className="w-full h-px bg-slate-800 my-6" />

            <div className="text-xs font-semibold text-slate-400">
                Joined <span className="text-slate-300">{joinDate || "N/A"}</span>
            </div>
        </div>
    );
}
