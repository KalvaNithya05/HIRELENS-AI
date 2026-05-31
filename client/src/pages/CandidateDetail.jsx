import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import { LogoFull } from "../components/Logo";

export default function CandidateDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState(null);
  const [responses, setResponses] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [videoErrorIds, setVideoErrorIds] = useState({});

  const buildVideoUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
    return path.startsWith("/") ? `${baseUrl}${path}` : `${baseUrl}/${path}`;
  };

  const getVideoType = (path) => {
    if (!path) return "video/webm";
    if (path.endsWith(".mp4")) return "video/mp4";
    if (path.endsWith(".ogg") || path.endsWith(".ogv")) return "video/ogg";
    return "video/webm";
  };

  useEffect(() => {
    const loadCandidateDetails = async () => {
      try {
        setLoading(true);
        const [candidateRes, responsesRes, eventsRes] = await Promise.all([
          api.get(`/api/candidates/${id}`),
          api.get(`/api/responses`, { params: { candidateId: id } }),
          api.get(`/api/events`, { params: { candidateId: id } }),
        ]);

        if (!candidateRes.data?.success) {
          throw new Error(candidateRes.data.message || "Failed to load candidate.");
        }

        setCandidate(candidateRes.data.candidate);
        setResponses(responsesRes.data.responses || []);
        setEvents(eventsRes.data.events || []);
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Unable to load candidate details.");
      } finally {
        setLoading(false);
      }
    };

    loadCandidateDetails();
  }, [id]);

  const formatDate = (value) => {
    if (!value) return "—";
    return new Date(value).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatStatus = (status) => {
    if (status === "completed") return "Completed";
    if (status === "review") return "Review";
    return "In Progress";
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <LogoFull titleClass="text-xl" showTagline={false} />
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-semibold text-secondary hover:bg-gray-50"
          >
            ← Back
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="card-premium p-12 text-center text-secondary">Loading candidate details…</div>
        ) : error ? (
          <div className="card-premium p-12 text-center text-red-700 bg-red-50 border-l-4 border-red-500">
            <p className="font-semibold">{error}</p>
            <button
              onClick={() => navigate("/dashboard")}
              className="mt-4 btn-primary bg-gradient-to-r from-primary-500 to-primary-900"
            >
              Return to Dashboard
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="card-premium p-6">
                <h2 className="text-xl font-semibold text-secondary mb-3">Candidate Information</h2>
                <div className="space-y-3 text-sm text-gray-600">
                  <p>
                    <span className="font-semibold text-gray-800">Name:</span> {candidate.name}
                  </p>
                  <p>
                    <span className="font-semibold text-gray-800">Email:</span> {candidate.email}
                  </p>
                  <p>
                    <span className="font-semibold text-gray-800">Status:</span> {formatStatus(candidate.status)}
                  </p>
                  <p>
                    <span className="font-semibold text-gray-800">Created:</span> {formatDate(candidate.createdAt)}
                  </p>
                  <p>
                    <span className="font-semibold text-gray-800">Last Updated:</span> {formatDate(candidate.updatedAt)}
                  </p>
                </div>
              </div>
              <div className="card-premium p-6">
                <h2 className="text-xl font-semibold text-secondary mb-3">Interview Summary</h2>
                <div className="space-y-3 text-sm text-gray-600">
                  <p>
                    <span className="font-semibold text-gray-800">Responses:</span> {responses.length}
                  </p>
                  <p>
                    <span className="font-semibold text-gray-800">Timeline Events:</span> {events.length}
                  </p>
                  <p>
                    <span className="font-semibold text-gray-800">Average Score:</span> {candidate.score ?? "Not scored"}
                  </p>
                  {candidate.videoUrl && (
                    <p>
                      <span className="font-semibold text-gray-800">Primary Video:</span>
                    </p>
                  )}
                </div>
              </div>
              <div className="card-premium p-6">
                <h2 className="text-xl font-semibold text-secondary mb-3">Quick Actions</h2>
                <div className="space-y-3 text-sm text-gray-600">
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="w-full btn-outline"
                  >
                    Return to dashboard
                  </button>
                </div>
              </div>
            </section>

            <section className="card-premium p-6">
              <h3 className="text-xl font-semibold text-secondary mb-4">Responses</h3>
              {responses.length === 0 ? (
                <p className="text-gray-600">No responses have been submitted yet.</p>
              ) : (
                <div className="space-y-4">
                  {responses.map((response) => (
                    <div key={response._id} className="rounded-3xl border border-gray-200 p-5 bg-white/80 shadow-sm">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-3">
                        <p className="text-sm text-gray-600">Question {response.answerNumber}</p>
                        <p className="text-xs text-gray-500">{formatDate(response.createdAt)}</p>
                      </div>
                      <p className="text-gray-800 font-semibold mb-3">{response.question}</p>
                      {response.videoUrl && !videoErrorIds[response._id] ? (
                        <video
                          controls
                          className="w-full rounded-xl border border-gray-200 bg-black"
                          onError={() => setVideoErrorIds((prev) => ({
                            ...prev,
                            [response._id]: true,
                          }))}
                        >
                          <source src={buildVideoUrl(response.videoUrl)} type={getVideoType(response.videoUrl)} />
                          Your browser does not support video playback.
                        </video>
                      ) : response.videoUrl ? (
                        <p className="text-sm text-gray-500">
                          Unable to play this video. It may be unavailable or the file path is broken.
                        </p>
                      ) : (
                        <p className="text-sm text-gray-500">No video recording available.</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="card-premium p-6">
              <h3 className="text-xl font-semibold text-secondary mb-4">Timeline</h3>
              {events.length === 0 ? (
                <p className="text-gray-600">Timeline events will appear here once the candidate starts the interview.</p>
              ) : (
                <div className="space-y-4">
                  {events.map((event) => (
                    <div key={event._id} className="rounded-3xl border border-gray-200 p-5 bg-white/80 shadow-sm">
                      <div className="flex items-center justify-between gap-4 mb-2">
                        <span className="font-semibold text-secondary">{event.eventType.replaceAll("_", " ")}</span>
                        <span className="text-xs text-gray-500">{formatDate(event.timestamp)}</span>
                      </div>
                      <p className="text-sm text-gray-600">{event.details || "No details provided."}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
