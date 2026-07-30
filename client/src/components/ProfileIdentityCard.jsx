import React from 'react';

export default function ProfileIdentityCard({ name, email, joinDate }) {

    // Generate an avatar initial
    const initial = name ? name.charAt(0).toUpperCase() : "U";

    return (
        <div className="group relative rounded-[24px] border border-white/5 bg-[#1B1918] p-10 flex flex-col items-center text-center shadow-sm hover:shadow-md hover:-translate-y-[2px] hover:border-white/10 transition-all duration-300">

            {/* Decorative Glow */}
            <div className="absolute top-12 left-1/2 -translate-x-1/2 w-40 h-40 bg-[radial-gradient(circle_at_center,rgba(255,138,42,0.08)_0%,transparent_70%)] rounded-full pointer-events-none transition-opacity duration-500 group-hover:opacity-100 opacity-60" />

            {/* Avatar Ring */}
            <div className="relative mb-6">
                <div className="w-[100px] h-[100px] rounded-full border-[2px] border-[#FF8A2A] flex items-center justify-center bg-[#151312] shadow-[0_0_20px_rgba(255,138,42,0.15)] transition-transform duration-500 group-hover:scale-105">
                    <span className="text-[36px] font-display font-bold text-white tracking-tight">{initial}</span>
                </div>
                {/* Online Indicator */}
                <div className="absolute bottom-1 right-1 w-[18px] h-[18px] rounded-full border-[3px] border-[#1B1918] bg-[#4ADE80] shadow-[0_0_10px_rgba(74,222,128,0.4)]" title="Online" />
            </div>

            <h2 className="text-[26px] font-display font-bold text-white tracking-tight mb-1">{name || "Fitness User"}</h2>
            <div className="text-[14px] font-medium text-[#FF8A2A] tracking-wide mb-8">{email || "No email provided"}</div>

            <div className="inline-flex flex-col items-center gap-1.5 w-full">
                <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#A39D99]">Account Status</div>
                <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-green-500/30 bg-green-500/5 text-green-500 text-[11px] font-bold uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(74,222,128,0.6)] animate-pulse" />
                    Active Member
                </div>
            </div>

            <div className="w-full h-px bg-white/5 my-8" />

            <div className="text-[13px] font-medium text-[#A39D99]">
                Joined {joinDate || "N/A"}
            </div>
        </div>
    );
}
