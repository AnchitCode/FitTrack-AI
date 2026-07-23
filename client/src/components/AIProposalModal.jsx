import React, { useState } from "react";
import DOMPurify from "dompurify";
import { marked } from "marked";
import { api } from "../services/api";

export default function AIProposalModal({ reviewId, isOpen, onClose }) {
  const [loading, setLoading] = useState(false);
  const [proposal, setProposal] = useState(null);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("idle"); // idle, generating, preview, approved, rejected

  // When modal opens, we should generate or fetch
  React.useEffect(() => {
    if (isOpen && status === "idle") {
      generateProposal();
    }
  }, [isOpen]);

  const generateProposal = async () => {
    setLoading(true);
    setError(null);
    try {
      // First try to see if there's a pending one
      // For simplicity, we just call generate which is idempotent
      const res = await api.post("/coach/ai/proposals/generate", { reviewId, type: "workout_adjustment" }); // Defaulting to workout adjustment for now
      setProposal(res.data);
      setStatus("preview");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to generate proposal.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    setLoading(true);
    try {
      await api.post(`/coach/ai/proposals/${proposal._id}/approve`);
      setStatus("approved");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to approve proposal.");
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    setLoading(true);
    try {
      await api.post(`/coach/ai/proposals/${proposal._id}/reject`);
      setStatus("rejected");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reject proposal.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-white mb-4">AI Coach Proposal</h2>

        {loading && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-400 mt-4">Generating personalized insights...</p>
          </div>
        )}

        {error && !loading && (
          <div className="bg-red-500/10 text-red-400 p-4 rounded-xl border border-red-500/20 mb-4">
            {error}
          </div>
        )}

        {status === "preview" && proposal && !loading && (
          <div className="space-y-6">
            <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-700/50">
               <h3 className="text-emerald-400 font-semibold mb-2">Explanation</h3>
               <div
                 className="text-gray-300 prose prose-invert max-w-none"
                 dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(marked.parse(proposal.explanation || "")) }}
               />
            </div>

            {proposal.proposedChanges && proposal.proposedChanges.length > 0 && (
              <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-700/50">
                 <h3 className="text-blue-400 font-semibold mb-3">Proposed Changes</h3>
                 <ul className="space-y-2">
                   {proposal.proposedChanges.map((change, idx) => (
                     <li key={idx} className="text-sm bg-gray-800 p-3 rounded-lg border border-gray-700 flex justify-between">
                       <span className="text-gray-200 font-medium">{change.operation}</span>
                       <span className="text-gray-400 font-mono">{JSON.stringify(change.payload)}</span>
                     </li>
                   ))}
                 </ul>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-700">
               <button
                 onClick={handleReject}
                 className="px-4 py-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
               >
                 Reject
               </button>
               <button
                 onClick={handleApprove}
                 className="px-6 py-2 rounded-xl bg-emerald-500 text-gray-900 font-semibold hover:bg-emerald-400 transition-colors"
               >
                 Approve & Apply
               </button>
            </div>
          </div>
        )}

        {status === "approved" && (
          <div className="text-center py-8">
            <div className="text-emerald-500 text-5xl mb-4">✓</div>
            <h3 className="text-xl font-bold text-white mb-2">Proposal Approved!</h3>
            <p className="text-gray-400 mb-6">Your active configuration has been updated.</p>
            <button
              onClick={onClose}
              className="bg-emerald-500 text-gray-900 font-semibold px-6 py-2 rounded-xl hover:bg-emerald-400"
            >
              Close
            </button>
          </div>
        )}

        {status === "rejected" && (
          <div className="text-center py-8">
            <h3 className="text-xl font-bold text-white mb-2">Proposal Rejected</h3>
            <p className="text-gray-400 mb-6">No changes were made to your plan.</p>
            <button
              onClick={onClose}
              className="bg-gray-700 text-white font-semibold px-6 py-2 rounded-xl hover:bg-gray-600"
            >
              Close
            </button>
          </div>
        )}

        {(!loading && status === "idle") && (
          <div className="flex justify-end mt-4">
             <button onClick={onClose} className="px-4 py-2 text-gray-400">Close</button>
          </div>
        )}
      </div>
    </div>
  );
}
