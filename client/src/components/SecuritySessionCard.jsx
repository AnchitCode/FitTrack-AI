import React from 'react';
import { Lock, LogOut } from 'lucide-react';

export default function SecuritySessionCard({ logoutAction }) {
    return (
        <div className="rounded-[24px] border border-white/5 bg-[#1B1918] p-8 sm:p-10 flex flex-col shadow-sm hover:shadow-md transition-shadow duration-300">
            <h3 className="text-[20px] font-display font-bold text-white tracking-tight mb-3 flex items-center gap-3">
                <Lock className="w-5 h-5 text-red-400" strokeWidth={2} />
                Security & Session
            </h3>

            <p className="text-[14px] text-[#A39D99] leading-relaxed mb-8">
                Logging out clears your active local session token. You will need to re-authenticate to safely resume tracking your fitness and weight metrics.
            </p>

            <button
                onClick={logoutAction}
                className="group relative mt-auto w-full flex items-center justify-center gap-3 rounded-[16px] bg-transparent border border-[#FF8A2A]/40 px-6 py-4 transition-all duration-300 hover:bg-[#FF8A2A]/10 hover:border-[#FF8A2A]/70 hover:shadow-[0_0_20px_rgba(255,138,42,0.15)]"
            >
                <span className="text-[13px] font-bold text-[#FF8A2A] uppercase tracking-[0.15em]">Secure Logout</span>
                <LogOut className="w-4 h-4 text-[#FF8A2A] group-hover:translate-x-1 transition-transform" strokeWidth={2} />
            </button>
        </div>
    );
}
