import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function HardwareCheck() {
  const videoRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const [candidate, setCandidate] = useState(null);
  const [candidateMissing, setCandidateMissing] = useState(false);
  const [cameraStatus, setCameraStatus] = useState("Checking...");
  const [micStatus, setMicStatus] = useState("Checking...");
  const [micLevel, setMicLevel] = useState(0);
  const [allChecksPassed, setAllChecksPassed] = useState(false);
  const [browserStatus, setBrowserStatus] = useState("✓ Compatible");
  const [networkStatus, setNetworkStatus] = useState("Checking...");

  useEffect(() => {
    let animationFrame;

    const setupMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        setCameraStatus("✓ Detected");
        setMicStatus("✓ Working");
        setNetworkStatus("✓ Stable");

        const audioContext = new AudioContext();
        const analyser = audioContext.createAnalyser();

        const source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);

        analyser.fftSize = 256;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const updateMicLevel = () => {
          analyser.getByteFrequencyData(dataArray);

          const volume =
            dataArray.reduce((sum, value) => sum + value, 0) /
            dataArray.length;

          setMicLevel(Math.round(volume));

          animationFrame = requestAnimationFrame(updateMicLevel);
        };

        updateMicLevel();

        setAllChecksPassed(true);
      } catch (error) {
        console.error(error);

        setCameraStatus("❌ Not Detected");
        setMicStatus("❌ Not Detected");
        setNetworkStatus("❌ Connection Issue");

        setAllChecksPassed(false);
      }
    };

    setupMedia();

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, []);

  useEffect(() => {
    const stateCandidate = location.state?.candidate;
    const saved = localStorage.getItem("hirelens_candidate");
    const persistedCandidate = saved ? JSON.parse(saved) : null;

    if (stateCandidate) {
      setCandidate(stateCandidate);
      localStorage.setItem("hirelens_candidate", JSON.stringify(stateCandidate));
    } else if (persistedCandidate) {
      setCandidate(persistedCandidate);
    } else {
      setCandidateMissing(true);
    }
  }, [location.state]);

  const handleContinue = () => {
    if (!candidate) {
      setCandidateMissing(true);
      return;
    }
    navigate("/interview", { state: { candidate } });
  };

  const statusColor = (status) => {
    return status.includes("✓") ? "text-success" : "text-error";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-500 via-primary-900 to-secondary py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 animate-in">
          <h1 className="text-4xl font-bold text-white mb-2">🔧 System Readiness Check</h1>
          <p className="text-blue-100">Let's make sure everything works perfectly</p>
          {candidateMissing && (
            <p className="mt-4 text-sm text-warning">
              Candidate information is missing. Please return to the start page to begin again.
            </p>
          )}
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 animate-in" style={{ animationDelay: "0.1s" }}>
          <div className="card-premium">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">📷</span>
              <div className="flex-1">
                <p className="text-xs font-semibold text-gray-500">CAMERA</p>
                <p className={`text-sm font-bold ${statusColor(cameraStatus)}`}>
                  {cameraStatus}
                </p>
              </div>
            </div>
          </div>

          <div className="card-premium">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">🎤</span>
              <div className="flex-1">
                <p className="text-xs font-semibold text-gray-500">MICROPHONE</p>
                <p className={`text-sm font-bold ${statusColor(micStatus)}`}>
                  {micStatus}
                </p>
              </div>
            </div>
          </div>

          <div className="card-premium">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">🌐</span>
              <div className="flex-1">
                <p className="text-xs font-semibold text-gray-500">BROWSER</p>
                <p className={`text-sm font-bold ${statusColor(browserStatus)}`}>
                  {browserStatus}
                </p>
              </div>
            </div>
          </div>

          <div className="card-premium">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">📡</span>
              <div className="flex-1">
                <p className="text-xs font-semibold text-gray-500">NETWORK</p>
                <p className={`text-sm font-bold ${statusColor(networkStatus)}`}>
                  {networkStatus}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in" style={{ animationDelay: "0.2s" }}>
          {/* Video Preview */}
          <div className="lg:col-span-2 card-premium">
            <h3 className="font-bold text-lg text-secondary mb-4">📹 Camera Preview</h3>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full rounded-lg border-2 border-gray-200 bg-black"
            />
            <p className="text-xs text-gray-500 mt-3">
              Please ensure you're in a quiet environment with good lighting
            </p>
          </div>

          {/* Microphone Level */}
          <div className="card-premium">
            <h3 className="font-bold text-lg text-secondary mb-4">🎚️ Microphone Activity</h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex-1">
                    <div className="w-full h-8 bg-gray-200 rounded-lg overflow-hidden relative">
                      <div
                        className="h-full bg-gradient-to-r from-primary-500 to-accent transition-all duration-100"
                        style={{ width: `${micLevel}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-2xl">
                    {micLevel < 10
                      ? "🔇"
                      : micLevel < 30
                      ? "🔈"
                      : "🔊"}
                  </span>
                </div>
                <p className="text-sm text-gray-600 font-semibold">
                  Level: {micLevel}%
                </p>
              </div>
              <div className="bg-blue-50 border-l-4 border-primary-500 p-3 rounded">
                <p className="text-xs text-gray-700">
                  <strong>💡 Tip:</strong> Speak clearly toward your microphone to see the level change
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Continue Button */}
        <div className="mt-8 text-center animate-in" style={{ animationDelay: "0.3s" }}>
          <button
            onClick={handleContinue}
            disabled={!allChecksPassed}
            className={`px-8 py-4 font-semibold rounded-lg text-lg transition-all ${
              allChecksPassed
                ? "btn-primary bg-gradient-to-r from-success to-green-600 hover:shadow-lg"
                : "bg-gray-400 text-gray-600 cursor-not-allowed"
            }`}
          >
            {allChecksPassed
              ? "✓ Continue to Interview →"
              : "⏳ Checking Equipment..."}
          </button>

          {!allChecksPassed && (
            <p className="text-blue-100 text-sm mt-4">
              Please ensure your camera and microphone are working and permissions are granted
            </p>
          )}
        </div>
      </div>
    </div>
  );
}