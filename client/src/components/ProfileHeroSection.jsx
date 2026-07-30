import React from 'react';

export default function ProfileHeroSection({ name, joinDate }) {
    return (
        <div className="relative w-full h-[260px] overflow-hidden rounded-[24px] border border-white/5 bg-[#151312] p-10 mb-6 shadow-lg flex flex-col justify-between">
            {/* Background Image & Gradient */}
            <img 
                src="/assets/profile-hero.png" 
                alt="Profile Hero Background" 
                className="absolute inset-0 w-full h-full object-cover object-center opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#151312] via-[#151312]/80 to-transparent pointer-events-none" />

            {/* Top Badge */}
            <div className="relative z-10 flex items-start">
               <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1B1918]/60 border border-white/10 backdrop-blur-md">
                   <span className="w-1.5 h-1.5 rounded-full bg-[#FF8A2A] shadow-[0_0_8px_rgba(255,138,42,0.8)]" />
                   <span className="text-[10px] font-bold text-[#A39D99] uppercase tracking-[0.15em]">Fitness Identity</span>
               </div>
            </div>

            {/* Bottom Content */}
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mt-auto">
                <div className="max-w-lg">
                   <h1 className="text-[42px] sm:text-[48px] font-display font-bold text-white tracking-tight mb-2 leading-none">Profile</h1>
                   <p className="text-[#A39D99] font-medium text-[14px] leading-relaxed max-w-[340px]">
                       Manage your account details, security settings, and view your overarching fitness summary.
                   </p>
                </div>

                <div className="text-left md:text-right hidden sm:block">
                    <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#A39D99] mb-1">Authenticated As</div>
                    <div className="text-[20px] font-bold text-white tracking-tight mb-0.5">{name || "User"}</div>
                    <div className="text-[13px] font-medium text-[#A39D99]">Since {joinDate || "Origin"}</div>
                </div>
            </div>
        </div>
    );
}
