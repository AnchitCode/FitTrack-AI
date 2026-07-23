import React from 'react';

export default function SecuritySessionCard({ logoutAction }) {
    return (
        <div className="glass-strong rounded-3xl p-8 border border-slate-700 bg-gradient-to-t from-rose-950/20 to-transparent flex flex-col">
            <h3 className="text-xl font-bold text-white tracking-tight mb-2 flex items-center gap-2">
                <svg className="w-5 h-5 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                Security & Session
            </h3>

            <p className="text-sm font-medium text-slate-400 leading-relaxed mb-8">
                Logging out clears your active local session token. You will need to re-authenticate to safely resume tracking your fitness and weight metrics.
            </p>

            <button
                onClick={logoutAction}
                className="group relative mt-auto w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-500/10 border border-rose-500/30 px-6 py-4 transition-all duration-300 hover:bg-rose-500 hover:border-rose-500 hover:shadow-glowOrange"
            >
                <span className="text-sm font-bold text-rose-400 group-hover:text-white transition-colors uppercase tracking-widest">Secure Logout</span>
                <svg className="w-4 h-4 text-rose-400 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            </button>
        </div>
    );
}
