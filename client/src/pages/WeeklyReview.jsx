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

  useEffect(() => {
    async function loadLatestReview() {
      try {
        const res = await api.get("/review/latest");
        setReview(res.data);
      } catch (err) {
        if (err.response?.status === 404) {
          setError("no_data");
        } else {
          setError("error");
        }
      } finally {
        setLoading(false);
      }
    }
    loadLatestReview();
  }, []);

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
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold px-6 py-3 rounded-xl hover:bg-emerald-500/30 transition-colors"
          >
            ✨ Ask AI Coach for Adjustments
          </button>
        </div>
      )}

      <AIProposalModal
        reviewId={review?._id}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          // If we want to refresh after approve, we could do it here
        }}
      />
    </div>
  );
}
