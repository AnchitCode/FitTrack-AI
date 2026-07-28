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
        <h1 className="text-3xl font-bold tracking-tight text-ft-text">Weekly Review</h1>
        <p className="text-ft-muted mt-2">
          Your deterministic summary and recommendations for the week.
        </p>
      </header>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="w-10 h-10 border-4 border-ft-green border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : error === "no_data" ? (
        <div className="bg-ft-surface-2/50 backdrop-blur-md rounded-2xl p-8 border border-ft-line/50 text-center">
          <h3 className="text-xl font-semibold text-ft-text mb-2">No Review Available</h3>
          <p className="text-ft-muted max-w-md mx-auto mb-6">
            Reviews are generated for completed Monday–Sunday weeks. Check back next Monday for your first weekly review!
          </p>
          <Link
            to="/dashboard"
            className="inline-block bg-ft-green text-ft-bg font-semibold px-6 py-2.5 rounded-xl hover:bg-ft-green/80 transition-colors"
          >
            Return to Dashboard
          </Link>
        </div>
      ) : error ? (
        <div className="bg-ft-red/10 text-ft-red p-4 rounded-xl border border-ft-red/20 text-center">
          An error occurred while loading your review.
        </div>
      ) : (
        <WeeklyReviewCard review={review} />
      )}

      {review && (
        <div className="mt-8 space-y-6">
          {/* AI Coach Actions or Premium Disabled Card */}
          {isAIAllowed ? (
            <div className="bg-ft-surface-2/80 backdrop-blur-md rounded-2xl p-6 border border-ft-green/30 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-xl">🤖</span>
                  <h3 className="text-lg font-bold text-ft-text">Gemini AI Coach Actions</h3>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-ft-green/20 text-ft-green border border-ft-green/30">
                  AI ALLOWLIST ACTIVE
                </span>
              </div>

              <div className="flex flex-wrap gap-4">
                <button
                  onClick={handleExplain}
                  disabled={explaining}
                  className="bg-ft-green/20 text-ft-green border border-ft-green/30 font-semibold px-5 py-2.5 rounded-xl hover:bg-ft-green/30 transition-colors disabled:opacity-50"
                >
                  {explaining ? "Explaining..." : "✨ Explain Review with AI"}
                </button>

                <button
                  onClick={() => setIsModalOpen(true)}
                  className="bg-ft-ember/20 text-ft-ember border border-ft-ember/30 font-semibold px-5 py-2.5 rounded-xl hover:bg-ft-ember/30 transition-colors"
                >
                  🚀 Ask AI Coach for Adjustments
                </button>
              </div>

              {explainError && (
                <div className="bg-ft-red/10 text-ft-red p-3 rounded-xl border border-ft-red/20 text-sm">
                  {explainError}
                </div>
              )}

              {explanationData && (
                <div className="mt-4 p-5 bg-ft-surface/60 rounded-xl border border-ft-line/60 space-y-3">
                  <h4 className="text-ft-green font-semibold">AI Narrative Explanation</h4>
                  <p className="text-ft-muted text-sm">{explanationData.summary}</p>
                  {explanationData.positives?.length > 0 && (
                    <div>
                      <span className="text-xs uppercase font-bold text-ft-green tracking-wider">Positives</span>
                      <ul className="list-disc list-inside text-xs text-ft-muted mt-1">
                        {explanationData.positives.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {explanationData.concerns?.length > 0 && (
                    <div>
                      <span className="text-xs uppercase font-bold text-ft-gold tracking-wider">Areas for Focus</span>
                      <ul className="list-disc list-inside text-xs text-ft-muted mt-1">
                        {explanationData.concerns.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {explanationData.nextStep && (
                    <div className="text-xs text-ft-muted pt-2 border-t border-ft-line">
                      <strong className="text-ft-muted">Recommended Next Step:</strong> {explanationData.nextStep}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-ft-surface-2/40 backdrop-blur-md rounded-2xl p-6 border border-ft-line/40 space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-xl">🤖</span>
                  <h3 className="text-lg font-bold text-ft-text">AI Coach — Coming Soon</h3>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-ft-surface-3 text-ft-muted border border-ft-line">
                  LIMITED PREVIEW
                </span>
              </div>
              <p className="text-sm text-ft-muted max-w-xl">
                Personalized AI narrative explanations and adaptive proposal adjustments are currently in limited preview. Your account will gain access soon!
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  disabled
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-ft-surface-3/60 text-ft-faint border border-ft-line cursor-not-allowed"
                >
                  ✨ Explain Review with AI (Coming Soon)
                </button>
                <button
                  disabled
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-ft-surface-3/60 text-ft-faint border border-ft-line cursor-not-allowed"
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
