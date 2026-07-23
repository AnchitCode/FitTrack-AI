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
          setReview(reviewRes.value.data);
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

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-white">Weekly Review</h1>
        <p className="text-gray-400 mt-2">
          Your deterministic summary and recommendations for the week.
        </p>
      </header>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : error === "no_data" ? (
        <div className="bg-gray-800/50 backdrop-blur-md rounded-2xl p-8 border border-gray-700/50 text-center">
          <h3 className="text-xl font-semibold text-white mb-2">No Review Available</h3>
          <p className="text-gray-400 max-w-md mx-auto mb-6">
            Reviews are generated for completed Monday–Sunday weeks. Check back next Monday for your first weekly review!
          </p>
          <Link
            to="/dashboard"
            className="inline-block bg-emerald-500 text-gray-900 font-semibold px-6 py-2.5 rounded-xl hover:bg-emerald-400 transition-colors"
          >
            Return to Dashboard
          </Link>
        </div>
      ) : error ? (
        <div className="bg-red-500/10 text-red-400 p-4 rounded-xl border border-red-500/20 text-center">
          An error occurred while loading your review.
        </div>
      ) : (
        <WeeklyReviewCard review={review} />
      )}

      {review && (
        <div className="mt-8 space-y-6">
          {/* AI Coach Actions or Premium Disabled Card */}
          {isAIAllowed ? (
            <div className="bg-gray-800/80 backdrop-blur-md rounded-2xl p-6 border border-emerald-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-xl">🤖</span>
                  <h3 className="text-lg font-bold text-white">Gemini AI Coach Actions</h3>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  AI ALLOWLIST ACTIVE
                </span>
              </div>

              <div className="flex flex-wrap gap-4">
                <button
                  onClick={handleExplain}
                  disabled={explaining}
                  className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold px-5 py-2.5 rounded-xl hover:bg-emerald-500/30 transition-colors disabled:opacity-50"
                >
                  {explaining ? "Explaining..." : "✨ Explain Review with AI"}
                </button>

                <button
                  onClick={() => setIsModalOpen(true)}
                  className="bg-purple-500/20 text-purple-300 border border-purple-500/30 font-semibold px-5 py-2.5 rounded-xl hover:bg-purple-500/30 transition-colors"
                >
                  🚀 Ask AI Coach for Adjustments
                </button>
              </div>

              {explainError && (
                <div className="bg-red-500/10 text-red-400 p-3 rounded-xl border border-red-500/20 text-sm">
                  {explainError}
                </div>
              )}

              {explanationData && (
                <div className="mt-4 p-5 bg-gray-900/60 rounded-xl border border-gray-700/60 space-y-3">
                  <h4 className="text-emerald-400 font-semibold">AI Narrative Explanation</h4>
                  <p className="text-gray-300 text-sm">{explanationData.summary}</p>
                  {explanationData.positives?.length > 0 && (
                    <div>
                      <span className="text-xs uppercase font-bold text-emerald-400 tracking-wider">Positives</span>
                      <ul className="list-disc list-inside text-xs text-gray-300 mt-1">
                        {explanationData.positives.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {explanationData.concerns?.length > 0 && (
                    <div>
                      <span className="text-xs uppercase font-bold text-amber-400 tracking-wider">Areas for Focus</span>
                      <ul className="list-disc list-inside text-xs text-gray-300 mt-1">
                        {explanationData.concerns.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {explanationData.nextStep && (
                    <div className="text-xs text-gray-400 pt-2 border-t border-gray-800">
                      <strong className="text-gray-300">Recommended Next Step:</strong> {explanationData.nextStep}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-gray-800/40 backdrop-blur-md rounded-2xl p-6 border border-gray-700/40 space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-xl">🤖</span>
                  <h3 className="text-lg font-bold text-white">AI Coach — Coming Soon</h3>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-700 text-gray-400 border border-gray-600">
                  LIMITED PREVIEW
                </span>
              </div>
              <p className="text-sm text-gray-400 max-w-xl">
                Personalized AI narrative explanations and adaptive proposal adjustments are currently in limited preview. Your account will gain access soon!
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  disabled
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-gray-700/60 text-gray-500 border border-gray-700 cursor-not-allowed"
                >
                  ✨ Explain Review with AI (Coming Soon)
                </button>
                <button
                  disabled
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-gray-700/60 text-gray-500 border border-gray-700 cursor-not-allowed"
                >
                  🚀 Ask AI Coach for Adjustments (Coming Soon)
                </button>
              </div>
            </div>
          )}

          {isAIAllowed && (
            <AIProposalModal
              reviewId={review?._id}
              isOpen={isModalOpen}
              onClose={() => {
                setIsModalOpen(false);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
