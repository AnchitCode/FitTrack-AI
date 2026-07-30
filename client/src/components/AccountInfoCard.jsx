import React from 'react';
import { Contact, User, Mail, Calendar } from 'lucide-react';

export default function AccountInfoCard({ name, email, joinDate }) {
    return (
        <div className="rounded-[24px] border border-white/5 bg-[#1B1918] p-8 sm:p-10 h-full flex flex-col shadow-sm hover:shadow-md transition-shadow duration-300">
            <h3 className="text-[20px] font-display font-bold text-white tracking-tight mb-8 flex items-center gap-3">
                <Contact className="w-5 h-5 text-[#FF8A2A]" strokeWidth={2} />
                Account Details
            </h3>

            <div className="space-y-4 flex-1">
                {/* Info Tile 1 */}
                <div className="flex items-center gap-5 p-4 rounded-[16px] bg-[#151312] border border-white/5 hover:border-white/10 transition-colors group">
                    <div className="w-[42px] h-[42px] shrink-0 rounded-full bg-[#1B1918] border border-white/5 flex items-center justify-center shadow-inner">
                        <User className="w-4 h-4 text-[#A39D99] group-hover:text-white transition-colors" strokeWidth={2} />
                    </div>
                    <div>
                        <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#A39D99] mb-1">Full Name</div>
                        <div className="text-[15px] font-semibold text-white tracking-tight">{name || "Not specified"}</div>
                    </div>
                </div>

                {/* Info Tile 2 */}
                <div className="flex items-center gap-5 p-4 rounded-[16px] bg-[#151312] border border-white/5 hover:border-white/10 transition-colors group">
                    <div className="w-[42px] h-[42px] shrink-0 rounded-full bg-[#1B1918] border border-white/5 flex items-center justify-center shadow-inner">
                        <Mail className="w-4 h-4 text-[#A39D99] group-hover:text-white transition-colors" strokeWidth={2} />
                    </div>
                    <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#A39D99] mb-1">Email Address</div>
                        <div className="text-[15px] font-semibold text-white tracking-tight truncate max-w-[200px] sm:max-w-[300px]">{email || "Not specified"}</div>
                    </div>
                </div>

                {/* Info Tile 3 */}
                <div className="flex items-center gap-5 p-4 rounded-[16px] bg-[#151312] border border-white/5 hover:border-white/10 transition-colors group">
                    <div className="w-[42px] h-[42px] shrink-0 rounded-full bg-[#1B1918] border border-white/5 flex items-center justify-center shadow-inner">
                        <Calendar className="w-4 h-4 text-[#A39D99] group-hover:text-white transition-colors" strokeWidth={2} />
                    </div>
                    <div>
                        <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#A39D99] mb-1">Account Created</div>
                        <div className="text-[15px] font-semibold text-white tracking-tight">{joinDate || "Origin"}</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
