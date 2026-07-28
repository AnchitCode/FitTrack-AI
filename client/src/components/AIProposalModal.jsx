import React, { useState } from "react";
import DOMPurify from "dompurify";
import { marked } from "marked";
import { api } from "../services/api";

/**
 * Bulletproof UUID generator that works across all browsers and secure/non-secure contexts.
 */
export function generateUUID() {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    // Fall through to fallback
  }

  // Robust RFC4122 v4 UUID generator fallback
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
    (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)
  );
}

/**
 * Safe markdown renderer helper that ensures marked() is called ONLY when input is a string.
 * Prevents runtime errors when objects/arrays/null are passed.
 */
export function renderMarkdown(value) {
  if (typeof value !== "string") return "";
  try {
    const raw = typeof marked.parse === "function" ? marked.parse(value) : marked(value);
    return DOMPurify.sanitize(typeof raw === "string" ? raw : String(raw));
  } catch (err) {
    console.error("Markdown parse error:", err);
    return "";
  }
}

/**
 * Component to safely render proposal explanation whether it is a string,
 * structured object (summary, positives, concerns, etc.), array, or unexpected shape.
 */
export function ProposalExplanation({ explanation }) {
  if (!explanation) return null;

  // 1. String Markdown content
  if (typeof explanation === "string") {
    const html = renderMarkdown(explanation);
    return (
      <div
        className="text-gray-300 prose prose-invert max-w-none text-sm"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  // 2. Structured Object content (summary, positives, concerns, nextStep, disclaimer)
  if (typeof explanation === "object" && !Array.isArray(explanation) && explanation !== null) {
    const { summary, positives, concerns, nextStep, disclaimer } = explanation;
    const hasKnownFields = summary || positives || concerns || nextStep || disclaimer;

    if (hasKnownFields) {
      return (
        <div className="space-y-3 text-sm">
          {summary && (
            <p className="text-gray-300 leading-relaxed font-normal">
              {typeof summary === "string" ? summary : JSON.stringify(summary)}
            </p>
          )}

          {Array.isArray(positives) && positives.length > 0 && (
            <div>
              <span className="text-xs uppercase font-bold text-emerald-400 tracking-wider">Positives</span>
              <ul className="list-disc list-inside text-gray-300 mt-1 space-y-1">
                {positives.map((item, idx) => (
                  <li key={idx}>{typeof item === "string" ? item : JSON.stringify(item)}</li>
                ))}
              </ul>
            </div>
          )}

          {Array.isArray(concerns) && concerns.length > 0 && (
            <div>
              <span className="text-xs uppercase font-bold text-amber-400 tracking-wider">Areas for Focus</span>
              <ul className="list-disc list-inside text-gray-300 mt-1 space-y-1">
                {concerns.map((item, idx) => (
                  <li key={idx}>{typeof item === "string" ? item : JSON.stringify(item)}</li>
                ))}
              </ul>
            </div>
          )}

          {nextStep && (
            <div className="pt-2 border-t border-gray-800 text-xs text-gray-400">
              <strong className="text-gray-200">Recommended Next Step:</strong>{" "}
              {typeof nextStep === "string" ? nextStep : JSON.stringify(nextStep)}
            </div>
          )}

          {disclaimer && (
            <p className="text-xs text-gray-500 italic pt-1">
              {typeof disclaimer === "string" ? disclaimer : JSON.stringify(disclaimer)}
            </p>
          )}
        </div>
      );
    }
  }

  // 3. Array content
  if (Array.isArray(explanation)) {
    return (
      <ul className="list-disc list-inside text-gray-300 text-sm space-y-1">
        {explanation.map((item, idx) => (
          <li key={idx}>
            {typeof item === "string" ? item : JSON.stringify(item)}
          </li>
        ))}
      </ul>
    );
  }

  // 4. Fallback for unexpected or malformed response shapes
  try {
    return (
      <div className="bg-amber-500/10 text-amber-300 p-3 rounded-xl border border-amber-500/20 text-xs space-y-2">
        <p className="font-semibold">The AI proposal could not be displayed in the expected format.</p>
        <pre className="font-mono bg-gray-900/60 p-2 rounded overflow-x-auto text-[11px]">
          {JSON.stringify(explanation, null, 2)}
        </pre>
      </div>
    );
  } catch {
    return (
      <div className="text-amber-400 text-xs p-2">
        The AI proposal could not be displayed in the expected format.
      </div>
    );
  }
}

/**
 * Error boundary component to catch any unexpected rendering failures inside the AI modal.
 * Ensures malformed proposals never crash or blank out the main page.
 */
export class AIModalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("AIProposalModal Boundary caught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-300 text-sm text-center space-y-2">
          <p className="font-semibold">The AI proposal could not be displayed in the expected format.</p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="px-3 py-1 bg-amber-500/20 text-amber-200 text-xs rounded hover:bg-amber-500/30"
          >
            Dismiss
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function AIProposalModal({ reviewId, isOpen, onClose }) {
  const [loading, setLoading] = useState(false);
  const [proposal, setProposal] = useState(null);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("idle"); // idle, preview, approved, rejected

  // State to hold idempotency keys for generation and approval
  const [generationRequestId, setGenerationRequestId] = useState(null);
  const [approvalRequestId, setApprovalRequestId] = useState(null);

  // Synchronize modal open/close lifecycle
  React.useEffect(() => {
    if (isOpen) {
      if (status === "idle" && !loading) {
        const key = generateUUID();
        setGenerationRequestId(key);
        generateProposal(key);
      }
    } else {
      // Reset state when modal is closed so next open generates fresh proposal request
      setStatus("idle");
      setProposal(null);
      setError(null);
      setGenerationRequestId(null);
      setApprovalRequestId(null);
    }
  }, [isOpen]);

  const generateProposal = async (keyToUse) => {
    if (loading) return; // Prevent duplicate clicks/requests while pending

    const key = keyToUse || generationRequestId || generateUUID();
    if (!generationRequestId) {
      setGenerationRequestId(key);
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.post(
        "/coach/ai/proposals/generate",
        {
          reviewId,
          type: "workout_adjustment",
          generationRequestId: key,
        },
        {
          headers: {
            "Idempotency-Key": key,
            "idempotency-key": key,
          },
        }
      );
      setProposal(res.data);
      setStatus("preview");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to generate proposal.");
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    if (loading) return;
    generateProposal(generationRequestId);
  };

  const handleApprove = async () => {
    if (loading || !proposal?._id) return;

    const key = approvalRequestId || generateUUID();
    if (!approvalRequestId) {
      setApprovalRequestId(key);
    }

    setLoading(true);
    setError(null);

    try {
      await api.post(
        `/coach/ai/proposals/${proposal._id}/approve`,
        { approvalRequestId: key },
        {
          headers: {
            "Idempotency-Key": key,
            "idempotency-key": key,
          },
        }
      );
      setStatus("approved");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to approve proposal.");
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (loading || !proposal?._id) return;

    setLoading(true);
    setError(null);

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
          <div className="bg-red-500/10 text-red-400 p-4 rounded-xl border border-red-500/20 mb-4 space-y-3">
            <p>{error}</p>
            <button
              onClick={handleRetry}
              className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30 transition-colors"
            >
              🔄 Retry Proposal Generation
            </button>
          </div>
        )}

        {status === "preview" && proposal && !loading && (
          <AIModalErrorBoundary>
            <div className="space-y-6">
              <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-700/50">
                <h3 className="text-emerald-400 font-semibold mb-2">Explanation</h3>
                <ProposalExplanation explanation={proposal.explanation} />
              </div>

              {proposal.proposedChanges && Array.isArray(proposal.proposedChanges) && proposal.proposedChanges.length > 0 && (
                <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-700/50">
                  <h3 className="text-blue-400 font-semibold mb-3">Proposed Changes</h3>
                  <ul className="space-y-2">
                    {proposal.proposedChanges.map((change, idx) => (
                      <li key={idx} className="text-sm bg-gray-800 p-3 rounded-lg border border-gray-700 flex justify-between">
                        <span className="text-gray-200 font-medium">{typeof change?.operation === "string" ? change.operation : JSON.stringify(change?.operation)}</span>
                        <span className="text-gray-400 font-mono">{JSON.stringify(change?.payload)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-700">
                <button
                  onClick={handleReject}
                  disabled={loading}
                  className="px-4 py-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-700 transition-colors disabled:opacity-50"
                >
                  Reject
                </button>
                <button
                  onClick={handleApprove}
                  disabled={loading}
                  className="px-6 py-2 rounded-xl bg-emerald-500 text-gray-900 font-semibold hover:bg-emerald-400 transition-colors disabled:opacity-50"
                >
                  Approve & Apply
                </button>
              </div>
            </div>
          </AIModalErrorBoundary>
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
