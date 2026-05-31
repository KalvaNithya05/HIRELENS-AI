import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Completed() {
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState(null);
  const [responses, setResponses] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSummary = async () => {
      const savedCandidate = localStorage.getItem("hirelens_candidate");
      if (!savedCandidate) {
        setError("Candidate session not found. Please start a new interview.");
        setLoading(false);
        return;
      }

      const parsedCandidate = JSON.parse(savedCandidate);
      if (!parsedCandidate._id) {
        setError("Incomplete candidate record. Please start a new interview.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const [candidateRes, responsesRes, eventsRes] = await Promise.all([
          api.get(`/api/candidates/${parsedCandidate._id}`),
          api.get("/api/responses", { params: { candidateId: parsedCandidate._id } }),
          api.get("/api/events", { params: { candidateId: parsedCandidate._id } }),
        ]);

        setCandidate(candidateRes.data.candidate || parsedCandidate);
        setResponses(responsesRes.data.responses || []);
        setEvents(eventsRes.data.events || []);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Unable to load interview summary.");
      } finally {
        setLoading(false);
      }
    };

    loadSummary();
  }, []);

  const getSubmissionTime = () => {
    const submitEvent = events.find((event) => event.eventType === "INTERVIEW_COMPLETED");
    return submitEvent
      ? new Date(submitEvent.timestamp).toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "—";
  };

  const getDuration = () => {
    const startEvent = events.find((event) => event.eventType === "INTERVIEW_STARTED");
    const endEvent = events.find((event) => event.eventType === "INTERVIEW_COMPLETED");
    if (!startEvent || !endEvent) return "—";

    const diff = new Date(endEvent.timestamp) - new Date(startEvent.timestamp);
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.round((diff % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  };

  const totalQuestions = 3;
  const answeredCount = responses.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-500 via-primary-900 to-secondary flex items-center justify-center py-8 px-4">
      <div className="card-premium max-w-3xl w-full animate-in">
        {loading ? (
          <div className="py-20 text-center text-white">Loading interview summary…</div>
        ) : error ? (
          <div className="py-20 text-center text-red-100 bg-red-600/10 rounded-3xl border border-red-600/20">
            <h2 className="text-2xl font-semibold text-red-100 mb-3">Unable to load summary</h2>
            <p className="text-sm text-red-200 mb-6">{error}</p>
            <button onClick={() => navigate("/")} className="btn-primary px-6 py-3">
              Return to Home
            </button>
          </div>
        ) : (
          <>
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-success/20 border-2 border-success mb-4">
                <span className="text-5xl">🎉</span>
              </div>
              <h1 className="text-4xl font-bold text-secondary mb-2">Interview Submitted Successfully</h1>
              <p className="text-gray-600">Your answers were saved and will be reviewed by the hiring team.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="rounded-3xl bg-white/90 p-6 shadow-sm border border-white/70">
                <p className="text-sm uppercase tracking-[0.2em] text-gray-500 mb-2">Candidate</p>
                <p className="text-xl font-semibold text-secondary">{candidate?.name || "—"}</p>
                <p className="text-gray-600 text-sm mt-1">{candidate?.email || "—"}</p>
              </div>
              <div className="rounded-3xl bg-white/90 p-6 shadow-sm border border-white/70">
                <p className="text-sm uppercase tracking-[0.2em] text-gray-500 mb-2">Answered</p>
                <p className="text-4xl font-bold text-secondary">{answeredCount}/{totalQuestions}</p>
                <p className="text-gray-600 text-sm mt-1">questions completed</p>
              </div>
              <div className="rounded-3xl bg-white/90 p-6 shadow-sm border border-white/70">
                <p className="text-sm uppercase tracking-[0.2em] text-gray-500 mb-2">Time</p>
                <p className="text-4xl font-bold text-secondary">{getDuration()}</p>
                <p className="text-gray-600 text-sm mt-1">interview duration</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div className="rounded-3xl bg-slate-900/95 p-6 text-white shadow-sm border border-white/10">
                <h2 className="text-lg font-semibold mb-3">Submission Details</h2>
                <p className="text-sm text-slate-300">Submitted at</p>
                <p className="text-xl font-semibold text-white">{getSubmissionTime()}</p>
                <p className="text-sm text-slate-400 mt-4">Status</p>
                <p className="text-lg font-semibold text-secondary mt-1">{candidate?.status === "completed" ? "Completed" : "Submitted"}</p>
              </div>
              <div className="rounded-3xl bg-white/90 p-6 shadow-sm border border-white/70">
                <h2 className="text-lg font-semibold mb-3">Review Snapshot</h2>
                <p className="text-sm text-gray-600">Responses recorded</p>
                <p className="text-2xl font-semibold text-secondary">{responses.length}</p>
                <p className="text-sm text-gray-600 mt-4">Events logged</p>
                <p className="text-2xl font-semibold text-secondary">{events.length}</p>
              </div>
            </div>

            <div className="space-y-4 mb-8 rounded-3xl bg-white/90 p-6 shadow-sm border border-white/70">
              <p className="font-semibold text-slate-900 text-center">Thank you for completing your interview.</p>
              <p className="text-sm text-slate-600 text-center">
                Your answers have been securely recorded and will be reviewed by the HireLens AI recruiting team.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <button onClick={() => navigate("/")} className="btn-primary w-full py-3">
                Return to Home
              </button>
            </div>

            <p className="text-center text-gray-500 text-xs mt-8">
              © 2024 HireLens AI. All interview data is encrypted and securely stored.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
