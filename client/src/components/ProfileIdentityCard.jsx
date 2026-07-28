import React from 'react';

export default function ProfileIdentityCard({ name, email, joinDate }) {

    // Generate an avatar initial
    const initial = name ? name.charAt(0).toUpperCase() : "U";

    return (
        <div className="group relative rounded-ft-lg border border-ft-line bg-ft-surface p-8 border border-ft-line hover:border-ft-line transition-colors flex flex-col items-center text-center">

            {/* Decorative Glow */}
            <div className="absolute top-12 left-1/2 -translate-x-1/2 w-32 h-32 bg-ft-ember/20 rounded-full blur-3xl -z-10 group-hover:bg-ft-ember/30 transition-colors duration-500" />

            {/* Avatar Ring */}
            <div className="relative mb-6">
                <div className="w-28 h-28 rounded-full bg-gradient-to-br from-ft-ember to-ft-ember p-1 shadow-ft-glow-ember transition-transform duration-500 group-hover:scale-105">
                    <div className="w-full h-full rounded-full bg-ft-surface flex items-center justify-center border-4 border-ft-surface">
                        <span className="text-4xl font-display font-bold text-ft-text">{initial}</span>
                    </div>
                </div>
                {/* Online Indicator */}
                <div className="absolute bottom-2 right-2 w-5 h-5 rounded-full border-4 border-ft-surface bg-ft-green shadow-ft-glow-green" title="Online" />
            </div>

            <h2 className="text-2xl font-display font-bold text-ft-text tracking-tight mb-1">{name || "Fitness User"}</h2>
            <div className="text-sm font-medium text-ft-ember tracking-wide mb-4">{email || "No email provided"}</div>

            <div className="inline-flex flex-col items-center gap-1 mt-2">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint">Account Status</div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-ft-green/10 border border-ft-green/20 text-ft-green text-[11px] font-bold uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-ft-green animate-pulse" />
                    Active Member
                </div>
            </div>

            <div className="w-full h-px bg-ft-surface-2 my-6" />

            <div className="text-xs font-semibold text-ft-muted">
                Joined <span className="text-ft-muted">{joinDate || "N/A"}</span>
            </div>
        </div>
    );
}
