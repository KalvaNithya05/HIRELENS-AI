import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { LogoFull } from "../components/Logo";

const statusLabels = {
  completed: "Completed",
  "in-progress": "In Progress",
  review: "Review",
};

export default function RecruiterDashboard() {
  const navigate = useNavigate();
  const [candidateList, setCandidateList] = useState([]);
  const [summary, setSummary] = useState({ totalCandidates: 0, completedInterviews: 0, pendingInterviews: 0, averageScore: 0 });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("latest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const [summaryRes, candidatesRes] = await Promise.all([
          api.get("/api/candidates/summary"),
          api.get("/api/candidates"),
        ]);

        if (summaryRes.data?.success) {
          setSummary(summaryRes.data.summary);
        }
        setCandidateList(candidatesRes.data.candidates || []);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const filteredCandidates = useMemo(() => {
    return candidateList
      .filter((candidate) => {
        const matchesName = candidate.name.toLowerCase().includes(search.toLowerCase());
        const matchesFilter = filter === "all" || candidate.status === filter;
        return matchesName && matchesFilter;
      })
      .sort((a, b) => {
        const first = new Date(a.createdAt);
        const second = new Date(b.createdAt);
        return sortOrder === "latest" ? second - first : first - second;
      });
  }, [candidateList, search, filter, sortOrder]);

  const formatDate = (value) => {
    if (!value) return "—";
    return new Date(value).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <LogoFull titleClass="text-xl" showTagline={false} />
          <button className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition" onClick={() => navigate("/")}>
            Home
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-secondary mb-2">📊 Recruiter Dashboard</h1>
            <p className="text-gray-600">Live candidate metrics and interview tracking.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full md:w-auto">
            <button
              onClick={() => navigate("/candidate/" + (filteredCandidates[0]?._id || ""))}
              className="btn-outline py-3"
              disabled={!filteredCandidates.length}
            >
              Open Top Candidate
            </button>
            <button
              className="btn-primary py-3"
              onClick={() => window.location.reload()}
            >
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-3xl bg-red-50 border border-red-200 p-5 text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          <div className="card hover:shadow-lg transition-all">
            <div className="mb-3 text-sm font-semibold text-gray-500">TOTAL CANDIDATES</div>
            <div className="text-3xl font-bold text-secondary">{summary.totalCandidates}</div>
          </div>
          <div className="card hover:shadow-lg transition-all">
            <div className="mb-3 text-sm font-semibold text-gray-500">COMPLETED INTERVIEWS</div>
            <div className="text-3xl font-bold text-secondary">{summary.completedInterviews}</div>
          </div>
          <div className="card hover:shadow-lg transition-all">
            <div className="mb-3 text-sm font-semibold text-gray-500">IN PROGRESS</div>
            <div className="text-3xl font-bold text-secondary">{summary.pendingInterviews}</div>
          </div>
          <div className="card hover:shadow-lg transition-all">
            <div className="mb-3 text-sm font-semibold text-gray-500">AVERAGE SCORE</div>
            <div className="text-3xl font-bold text-secondary">{summary.averageScore.toFixed(2)}</div>
          </div>
        </div>

        <div className="card p-6 mb-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
            <div>
              <h2 className="text-2xl font-semibold text-secondary">Candidates</h2>
              <p className="text-gray-600">Search, filter, and sort candidate records.</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:grid-cols-4">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name"
                className="rounded-lg border border-gray-200 px-4 py-3 focus:border-primary-500 outline-none"
              />
              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="rounded-lg border border-gray-200 px-4 py-3 focus:border-primary-500 outline-none"
              >
                <option value="all">All Status</option>
                <option value="completed">Completed</option>
                <option value="in-progress">In Progress</option>
                <option value="review">Review</option>
              </select>
              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                className="rounded-lg border border-gray-200 px-4 py-3 focus:border-primary-500 outline-none"
              >
                <option value="latest">Latest</option>
                <option value="oldest">Oldest</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-secondary">Loading candidates…</div>
          ) : filteredCandidates.length === 0 ? (
            <div className="p-8 text-center text-gray-600">No candidates found for the selected criteria.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-y-3">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-gray-500">
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Email</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Created</th>
                    <th className="px-5 py-3">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCandidates.map((candidate) => (
                    <tr
                      key={candidate._id}
                      onClick={() => navigate(`/candidate/${candidate._id}`)}
                      className="cursor-pointer bg-white shadow-sm transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <div className="font-semibold text-secondary">{candidate.name}</div>
                      </td>
                      <td className="px-5 py-4 text-gray-600">{candidate.email}</td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${candidate.status === "completed" ? "bg-green-100 text-green-700" : candidate.status === "review" ? "bg-yellow-100 text-yellow-700" : "bg-blue-100 text-blue-700"}`}>
                          {statusLabels[candidate.status] || "Unknown"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-gray-600">{formatDate(candidate.createdAt)}</td>
                      <td className="px-5 py-4 text-gray-600">{candidate.score ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
