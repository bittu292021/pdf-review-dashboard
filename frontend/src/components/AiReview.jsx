import { useState } from "react";
import { analyzePdf } from "../api";

export default function AiReview({ pdf, onAnalyzed }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await analyzePdf(pdf._id);
      onAnalyzed(res.data); // pass result up so parent can save it onto the pdf object
    } catch (err) {
      setError(err.response?.data?.error || "Analysis failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const analysis = pdf.analysis;

  return (
    <div className="ai-review">
      <div className="ai-review-header">
        <h4>AI Review</h4>
        <button onClick={handleAnalyze} disabled={loading}>
          {loading ? "Analyzing..." : analysis ? "Re-analyze" : "Analyze with AI"}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {!analysis && !loading && (
        <p className="empty">Click "Analyze with AI" to get a smart review of this document.</p>
      )}

      {analysis && (
        <div className="analysis-card">
          <span className="doc-type-badge">{analysis.documentType}</span>
          <p className="analysis-summary">{analysis.summary}</p>

          {analysis.strengths?.length > 0 && (
            <div className="analysis-section strengths">
              <strong>Strengths</strong>
              <ul>{analysis.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
          )}

          {analysis.weaknesses?.length > 0 && (
            <div className="analysis-section weaknesses">
              <strong>Areas to improve</strong>
              <ul>{analysis.weaknesses.map((w, i) => <li key={i}>{w}</li>)}</ul>
            </div>
          )}

          {analysis.suggestions?.length > 0 && (
            <div className="analysis-section suggestions">
              <strong>Suggestions</strong>
              <ul>{analysis.suggestions.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
