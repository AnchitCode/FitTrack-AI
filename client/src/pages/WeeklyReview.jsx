import React, { useState, useEffect } from "react";
import WeeklyReviewCard from "../components/WeeklyReviewCard";
import AIProposalModal from "../components/AIProposalModal";
import { api } from "../services/api";
import { Link } from "react-router-dom";

export default function WeeklyReview() {
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [aiStatus, setAiStatus] = useState({ enabled: false, access: "coming_soon", providerAvailable: true });
  const [generatingNext, setGeneratingNext] = useState(false);
  const [generateError, setGenerateError] = useState(null);

  const [explaining, setExplaining] = useState(false);
  const [explanationData, setExplanationData] = useState(null);
  const [explainError, setExplainError] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [reviewRes, statusRes] = await Promise.allSettled([
          api.get("/review/latest"),
          api.get("/coach/ai/status"),
        ]);

        if (reviewRes.status === "fulfilled") {
          const data = reviewRes.value.data;
          // The API returns either a review document directly, or 
          // { review: null, status: "insufficient_data" } when no completed week exists.
          if (data?.status === "insufficient_data" || data?.review === null) {
            setError("no_data");
          } else {
            setReview(data);
          }
        } else if (reviewRes.reason?.response?.status === 404) {
          setError("no_data");
        } else {
          setError("error");
        }

        if (statusRes.status === "fulfilled") {
          setAiStatus(statusRes.value.data);
        }
      } catch (err) {
        setError("error");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const isAIAllowed = aiStatus?.enabled === true && aiStatus?.access === "allowed";

  const handleExplain = async () => {
    if (!isAIAllowed || !review?._id) return;
    setExplaining(true);
    setExplainError(null);
    try {
      const res = await api.post("/coach/ai/explain", { reviewId: review._id });
      setExplanationData(res.data?.explanation);
    } catch (err) {
      setExplainError(err.response?.data?.message || "Failed to generate explanation.");
    } finally {
      setExplaining(false);
    }
  };

  const handleGenerateNextWeek = async () => {
    if (!review?._id) return;
    setGeneratingNext(true);
    setGenerateError(null);
    try {
      await api.post("/review/generate-next-week", { reviewId: review._id });
      // Redirect to the dashboard or weekly plan to see the new week
      window.location.href = "/my-plan";
    } catch (err) {
      setGenerateError(err.response?.data?.message || "Failed to generate next week's plan.");
      setGeneratingNext(false);
    }
  };

  return (
    <div className="max-w-[1000px] mx-auto space-y-8 pb-12 font-inter">
      {/* Premium Hero Section */}
      <header className="relative w-full h-[240px] rounded-[24px] overflow-hidden bg-[#151312] border border-white/5 shadow-xl">
         <img 
            src="/assets/weekly-review-hero.png" 
            alt="Weekly Review" 
            className="absolute inset-0 w-full h-full object-cover object-[70%_center] sm:object-right opacity-90" 
         />
         <div className="absolute inset-0 bg-gradient-to-r from-[#151312] via-[#151312]/90 to-transparent" />
         
         <div className="relative z-10 flex flex-col justify-center h-full px-8 sm:px-12">
            <h1 className="text-4xl sm:text-5xl font-display font-bold text-white tracking-tight mb-2">Weekly Review</h1>
            <p className="text-[#A39D99] font-medium text-lg max-w-md">
              Your deterministic summary and recommendations for the week.
            </p>
         </div>
      </header>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="w-10 h-10 border-4 border-[#FF8A2A] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : error === "no_data" ? (
        <div className="bg-[#1D1A18] rounded-[20px] p-8 border border-white/5 text-center">
          <h3 className="text-xl font-semibold text-white mb-2">No Review Available</h3>
          <p className="text-[#A39D99] max-w-md mx-auto mb-6">
            Reviews are generated for completed Monday–Sunday weeks. Check back next Monday for your first weekly review!
          </p>
          <Link
            to="/dashboard"
            className="inline-block bg-white text-[#151312] font-semibold px-6 py-2.5 rounded-xl hover:bg-white/90 transition-colors"
          >
            Return to Dashboard
          </Link>
        </div>
      ) : error ? (
        <div className="bg-red-900/10 text-red-400 p-4 rounded-xl border border-red-900/20 text-center">
          An error occurred while loading your review.
        </div>
      ) : (
        <WeeklyReviewCard 
           review={review} 
           aiCoachSlot={
              <div className="col-span-1 md:col-span-2">
                 {isAIAllowed ? (
                   <div className="bg-[#1D1A18] rounded-[20px] p-8 border border-white/5 space-y-6 shadow-sm hover:shadow-md transition-shadow">
                     <div className="flex items-center justify-between">
                       <div className="flex items-center space-x-4">
                         <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-b from-[#2A2623] to-[#201C1A] border border-white/5 shadow-[0_0_15px_rgba(255,138,42,0.15)] text-xl">
                            🤖
                         </div>
                         <h3 className="text-xl font-bold text-white">AI Coach Actions</h3>
                       </div>
                       <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#FF8A2A]/10 text-[#FF8A2A] border border-[#FF8A2A]/20">
                         AI Allowlist Active
                       </span>
                     </div>
       
                     <div className="flex flex-wrap gap-4">
                       <button
                         onClick={handleGenerateNextWeek}
                         disabled={generatingNext}
                         className="bg-[#FF8A2A] text-[#151312] font-semibold px-6 py-3 rounded-xl hover:bg-[#FF8A2A]/90 transition-colors text-sm flex items-center gap-2"
                       >
                         {generatingNext ? "Generating..." : "Generate Next Week"}
                       </button>

                       <button
                         onClick={handleExplain}
                         disabled={explaining}
                         className="bg-[#2A2623] text-white border border-white/10 font-semibold px-6 py-3 rounded-xl hover:bg-[#332E2A] transition-colors disabled:opacity-50 text-sm flex items-center gap-2"
                       >
                         ✨ {explaining ? "Explaining..." : "Explain Review"}
                       </button>
       
                       <button
                         onClick={() => setIsModalOpen(true)}
                         className="bg-[#FF8A2A]/10 text-[#FF8A2A] border border-[#FF8A2A]/30 font-semibold px-6 py-3 rounded-xl hover:bg-[#FF8A2A]/20 transition-colors text-sm flex items-center gap-2"
                       >
                         🚀 Ask AI Coach for Adjustments
                       </button>
                     </div>
                     
                     {generateError && (
                       <div className="bg-red-900/10 text-red-400 p-4 rounded-xl border border-red-900/20 text-sm">
                         {generateError}
                       </div>
                     )}
       
                     {explainError && (
                       <div className="bg-red-900/10 text-red-400 p-4 rounded-xl border border-red-900/20 text-sm">
                         {explainError}
                       </div>
                     )}
       
                     {explanationData && (
                       <div className="mt-4 p-6 bg-[#171514] rounded-xl border border-white/5 space-y-4">
                         <h4 className="text-[#FF8A2A] font-semibold text-sm tracking-wider uppercase">AI Narrative Explanation</h4>
                         <p className="text-[#A39D99] text-sm leading-relaxed">{explanationData.summary}</p>
                         
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/5">
                             {explanationData.positives?.length > 0 && (
                               <div>
                                 <span className="text-[11px] uppercase font-bold text-white tracking-wider">Positives</span>
                                 <ul className="list-disc list-inside text-sm text-[#A39D99] mt-2 space-y-1">
                                   {explanationData.positives.map((p, i) => (
                                     <li key={i}>{p}</li>
                                   ))}
                                 </ul>
                               </div>
                             )}
                             {explanationData.concerns?.length > 0 && (
                               <div>
                                 <span className="text-[11px] uppercase font-bold text-[#FF8A2A] tracking-wider">Areas for Focus</span>
                                 <ul className="list-disc list-inside text-sm text-[#A39D99] mt-2 space-y-1">
                                   {explanationData.concerns.map((c, i) => (
                                     <li key={i}>{c}</li>
                                   ))}
                                 </ul>
                               </div>
                             )}
                         </div>
                         {explanationData.nextStep && (
                           <div className="text-sm text-[#A39D99] pt-4 border-t border-white/5">
                             <strong className="text-white">Recommended Next Step:</strong> {explanationData.nextStep}
                           </div>
                         )}
                       </div>
                     )}
                   </div>
                 ) : (
                   <div className="bg-[#1D1A18] rounded-[20px] p-8 border border-white/5 space-y-4 shadow-sm relative overflow-hidden">
                     <div className="flex items-center justify-between">
                       <div className="flex items-center space-x-4">
                         <div className="w-12 h-12 rounded-full flex items-center justify-center bg-[#2A2623] border border-white/5 text-xl opacity-50">
                            🤖
                         </div>
                         <h3 className="text-xl font-bold text-white/50">AI Coach — Coming Soon</h3>
                       </div>
                       <span className="px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase bg-white/5 text-white/50 border border-white/10">
                         LIMITED PREVIEW
                       </span>
                     </div>
                     <p className="text-sm text-[#A39D99] max-w-xl pl-16">
                       Personalized AI narrative explanations and adaptive proposal adjustments are currently in limited preview. Your account will gain access soon!
                     </p>
                     <div className="flex flex-wrap gap-4 pl-16 pt-2">
                       <button
                         onClick={handleGenerateNextWeek}
                         disabled={generatingNext}
                         className="bg-[#FF8A2A] text-[#151312] font-semibold px-6 py-3 rounded-xl hover:bg-[#FF8A2A]/90 transition-colors text-sm flex items-center gap-2"
                       >
                         {generatingNext ? "Generating..." : "Generate Next Week"}
                       </button>
                       <button
                         disabled
                         className="px-6 py-3 text-sm font-semibold rounded-xl bg-[#2A2623]/50 text-white/30 border border-white/5 cursor-not-allowed flex items-center gap-2"
                       >
                         ✨ Explain Review with AI (Coming Soon)
                       </button>
                       <button
                         disabled
                         className="px-6 py-3 text-sm font-semibold rounded-xl bg-[#2A2623]/50 text-white/30 border border-white/5 cursor-not-allowed flex items-center gap-2"
                       >
                         🚀 Ask AI Coach for Adjustments (Coming Soon)
                       </button>
                     </div>
                     {generateError && (
                       <div className="ml-16 bg-red-900/10 text-red-400 p-4 rounded-xl border border-red-900/20 text-sm">
                         {generateError}
                       </div>
                     )}
                   </div>
                 )}
              </div>
           }
        />
      )}

      {isAIAllowed && review && (
        <AIProposalModal
          reviewId={review._id}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}
