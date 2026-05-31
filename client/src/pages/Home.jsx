import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { LogoFull } from "../components/Logo";

export default function Home() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [candidate, setCandidate] = useState(() => {
    const saved = localStorage.getItem("hirelens_candidate");
    return saved ? JSON.parse(saved) : null;
  });

  const handleStartInterview = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      setError("Please fill in all fields");
      return;
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/api/candidates", {
        name,
        email,
      });

      if (response.data?.success) {
        const candidateData = response.data.candidate;
        setCandidate(candidateData);
        localStorage.setItem("hirelens_candidate", JSON.stringify(candidateData));
        navigate("/hardware-check", {
          state: { candidate: candidateData },
        });
      } else {
        setError("Unable to create candidate. Please try again.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "An error occurred while creating your profile."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-500 via-primary-900 to-secondary">
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-screen">
        {/* Left: Branding */}
        <div className="flex flex-col justify-center items-center px-8 py-16 text-white animate-in">
          <LogoFull iconSize={84} titleClass="text-6xl" showTagline={false} />
        </div>

        {/* Right: Registration Form */}
        <div className="flex justify-center items-center px-8 py-16 animate-in" style={{ animationDelay: "0.2s" }}>
          <div className="card-premium w-full max-w-md">
            <h2 className="text-3xl font-bold text-secondary mb-2">Let's Begin</h2>
            <p className="text-gray-600 mb-8">Start your interview in just a few seconds</p>

            <form onSubmit={handleStartInterview} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-secondary mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary-500 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-secondary mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary-500 focus:outline-none transition-colors"
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded">
                  <p className="font-semibold">⚠️ {error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary bg-gradient-to-r from-primary-500 to-primary-900 text-lg font-semibold"
              >
                {loading ? "Starting Interview..." : "Start Interview →"}
              </button>

              <p className="text-center text-xs text-gray-500">
                ✓ Camera & microphone check included  •  ✓ Takes 5-10 minutes
              </p>

              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="text-sm text-white/80 underline underline-offset-4 hover:text-white"
                >
                  Recruiter Dashboard
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}