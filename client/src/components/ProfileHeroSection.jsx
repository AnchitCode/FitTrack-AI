import React from 'react';

export default function ProfileHeroSection({ name, joinDate }) {
    return (
        <div className="relative overflow-hidden glass-strong rounded-3xl p-8 mb-8 border border-slate-700">
            {/* Ambient Backgrounds */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-neon-blue/10 rounded-full blur-[100px] -z-10 translate-x-1/3 -translate-y-1/3" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-neon-purple/5 rounded-full blur-[80px] -z-10 -translate-x-1/2 translate-y-1/2" />

            <div className="relative flex flex-col md:flex-row justify-between items-start md:items-end gap-6 z-10">
                <div className="max-w-xl">
                   <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-slate-300 text-xs font-bold uppercase tracking-widest mb-4">
                       <span className="w-2 h-2 rounded-full bg-neon-blue shadow-[0_0_8px_rgba(79,209,255,0.8)]" />
                       Fitness Identity
                   </div>
                   <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-2">Profile</h1>
                   <p className="text-slate-400 font-medium text-base">
                       Manage your account details, security settings, and view your overarching fitness summary.
                   </p>
                </div>

                <div className="text-left md:text-right hidden sm:block">
                    <div className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-1">Authenticated As</div>
                    <div className="text-lg font-bold text-white">{name || "User"}</div>
                    <div className="text-sm font-medium text-slate-400">Since {joinDate || "Origin"}</div>
                </div>
            </div>
        </div>
    );
}
