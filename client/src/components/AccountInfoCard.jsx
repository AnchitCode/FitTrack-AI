import React from 'react';

export default function AccountInfoCard({ name, email, joinDate }) {
    return (
        <div className="glass-strong rounded-3xl p-8 border border-slate-700 h-full flex flex-col justify-center">
            <h3 className="text-xl font-bold text-white tracking-tight mb-6 flex items-center gap-2">
                <svg className="w-5 h-5 text-neon-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" /></svg>
                Account Details
            </h3>

            <div className="space-y-4">
                {/* Info Tile 1 */}
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    </div>
                    <div>
                        <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-0.5">Full Name</div>
                        <div className="text-sm font-semibold text-white">{name || "Not specified"}</div>
                    </div>
                </div>

                {/* Info Tile 2 */}
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    </div>
                    <div>
                        <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-0.5">Email Address</div>
                        <div className="text-sm font-semibold text-white truncate max-w-[200px] sm:max-w-[300px]">{email || "Not specified"}</div>
                    </div>
                </div>

                {/* Info Tile 3 */}
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </div>
                    <div>
                        <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-0.5">Account Created</div>
                        <div className="text-sm font-semibold text-white">{joinDate || "Origin"}</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
