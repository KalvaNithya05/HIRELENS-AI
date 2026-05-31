import { useRef, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api";

export default function Interview() {
  const location = useLocation();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [recording, setRecording] = useState(false);
  const [videoURL, setVideoURL] = useState("");
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunks = useRef([]);

  const questions = [
    "Tell me about yourself.",
    "Explain a project you are proud of.",
    "Why do you want to work with us?",
  ];

  const saveEvent = async (eventType, details) => {
    try {
      if (!candidate?._id) return;

      await api.post("/api/events", {
        candidateId: candidate._id,
        eventType,
        details,
      });
    } catch (error) {
      console.error("Event save failed:", error);
    }
  };

  const saveResponse = async (question, answerNumber, videoUrl) => {
    try {
      if (!candidate?._id) return null;

      const response = await api.post("/api/responses", {
        candidateId: candidate._id,
        question,
        answerNumber,
        videoUrl,
      });
      return response.data?.response;
    } catch (error) {
      console.error("Response save failed:", error);
      return null;
    }
  };

  const uploadVideoFile = async (blob) => {
    if (!blob) return null;
    try {
      const formData = new FormData();
      formData.append("file", blob, `response-${Date.now()}.webm`);
      const uploadRes = await api.post("/api/uploads", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return uploadRes.data?.url || null;
    } catch (error) {
      console.error("Video upload failed:", error);
      return null;
    }
  };

  useEffect(() => {
    const stateCandidate = location.state?.candidate;
    const saved = localStorage.getItem("hirelens_candidate");

    if (stateCandidate) {
      setCandidate(stateCandidate);
      localStorage.setItem("hirelens_candidate", JSON.stringify(stateCandidate));
    } else if (saved) {
      setCandidate(JSON.parse(saved));
    } else {
      navigate("/");
    }
  }, [location.state, navigate]);

  useEffect(() => {
    if (candidate?._id) {
      saveEvent("INTERVIEW_STARTED", "Candidate started the interview session.");
    }
  }, [candidate]);

  useEffect(() => {
    if (candidate?._id) {
      saveEvent("QUESTION_STARTED", `Started question ${currentQuestion + 1}`);
    }
  }, [candidate?._id, currentQuestion]);

  useEffect(() => {
    const handleBlur = () => saveEvent("WINDOW_BLUR", "Candidate left the interview window.");
    const handleFocus = () => saveEvent("WINDOW_FOCUS", "Candidate returned to the interview window.");
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        handleBlur();
      } else if (document.visibilityState === "visible") {
        handleFocus();
      }
    };

    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [candidate?._id]);

  useEffect(() => {
    return () => {
      stopAllStreams();
    };
  }, []);

  // Helper function to stop all active camera and microphone streams
  const stopAllStreams = () => {
    const stream = videoRef.current?.srcObject;
    if (stream) {
      stream.getTracks().forEach((track) => {
        track.stop();
      });
    }
  };

  // Start recording video and audio
  const startRecording = async () => {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      recordedChunks.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunks.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks.current, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        setRecordedBlob(blob);
        setVideoURL(url);
      };

      mediaRecorder.start();
      setRecording(true);
      saveEvent("RECORDING_STARTED", `Recording started for question ${currentQuestion + 1}`);
    } catch (err) {
      console.error("Recording Error:", err);
      setError("Unable to access your camera or microphone. Please check permissions and try again.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    stopAllStreams();
    setRecording(false);
    saveEvent("RECORDING_STOPPED", `Recording stopped for question ${currentQuestion + 1}`);
  };

  const handleSubmitAnswer = async () => {
    if (!recordedBlob) {
      setError("Please record your answer before submitting.");
      return;
    }

    setError("");
    setUploading(true);
    setSaving(true);

    try {
      const uploadedUrl = await uploadVideoFile(recordedBlob);
      if (!uploadedUrl) {
        setError("Video upload failed. Please try again.");
        return;
      }

      const answerNumber = currentQuestion + 1;
      const savedResponse = await saveResponse(questions[currentQuestion], answerNumber, uploadedUrl);
      if (!savedResponse) {
        setError("Unable to save your answer. Please try again.");
        return;
      }

      saveEvent("ANSWER_SUBMITTED", `Submitted answer for question ${answerNumber}`);

      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion((value) => value + 1);
        setVideoURL("");
        setRecordedBlob(null);
        recordedChunks.current = [];
        saveEvent("QUESTION_STARTED", `Started question ${answerNumber + 1}`);
      } else {
        await api.put(`/api/candidates/${candidate._id}`, { status: "completed" });
        saveEvent("INTERVIEW_COMPLETED", "Candidate completed all interview questions.");
        const updatedCandidate = { ...candidate, status: "completed" };
        localStorage.setItem("hirelens_candidate", JSON.stringify(updatedCandidate));
        navigate("/completed");
      }
    } catch (err) {
      console.error(err);
      setError("There was an issue submitting your answer. Please try again.");
    } finally {
      setUploading(false);
      setSaving(false);
    }
  };

  const progressPercent = Math.round(((currentQuestion + 1) / questions.length) * 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-500 via-primary-900 to-secondary py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 animate-in">
          <h1 className="text-4xl font-bold text-white mb-2">🎤 Interview Question</h1>
          <p className="text-blue-100">Answer thoughtfully and be yourself</p>
        </div>

        {/* Progress Bar */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 animate-in">
          <div className="flex justify-between items-center mb-3">
            <span className="font-semibold text-gray-700">
              Question {currentQuestion + 1} of {questions.length}
            </span>
            <span className="text-sm text-gray-500">{progressPercent}%</span>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary-500 to-accent transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Interview Tips */}
          <div className="lg:col-span-1 animate-in">
            <div className="card-premium">
              <h3 className="font-bold text-lg text-secondary mb-4 flex items-center gap-2">
                💡 Interview Tips
              </h3>
              <ul className="space-y-3">
                <li className="flex gap-3">
                  <span className="text-primary-500 font-bold flex-shrink-0">✓</span>
                  <span className="text-sm text-gray-600">Speak clearly and confidently</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary-500 font-bold flex-shrink-0">✓</span>
                  <span className="text-sm text-gray-600">Maintain eye contact with camera</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary-500 font-bold flex-shrink-0">✓</span>
                  <span className="text-sm text-gray-600">Keep answers concise (1-2 min)</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary-500 font-bold flex-shrink-0">✓</span>
                  <span className="text-sm text-gray-600">Avoid background noise</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-primary-500 font-bold flex-shrink-0">✓</span>
                  <span className="text-sm text-gray-600">Take a moment to think</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Center & Right: Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Question Card */}
            <div className="card-premium animate-in">
              <p className="text-2xl font-semibold text-secondary leading-relaxed">
                {questions[currentQuestion]}
              </p>
            </div>

            {/* Video Preview */}
            <div className="card-premium animate-in">
              <h3 className="font-bold text-lg text-secondary mb-4">📹 Camera Feed</h3>
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full rounded-lg border-2 border-gray-200 bg-black"
              />
            </div>

            {/* Recording Button */}
            <div className="animate-in">
              {!recording ? (
                <button
                  onClick={startRecording}
                  className="w-full btn-primary bg-gradient-to-r from-orange-500 to-red-500 hover:shadow-lg"
                >
                  ● Start Recording
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="w-full py-3 bg-red-600 text-white font-semibold rounded-lg transition-all hover:shadow-lg animate-pulse"
                >
                  ■ Stop Recording
                </button>
              )}
            </div>

            {/* Preview and Submit */}
            {videoURL && (
              <div className="card-premium animate-in bg-green-50 border-2 border-green-200">
                <h3 className="font-bold text-lg text-secondary mb-4">✓ Your Answer Preview</h3>
                <video
                  src={videoURL}
                  controls
                  className="w-full rounded-lg border-2 border-green-300 bg-black mb-4"
                />

                <button
                  onClick={handleSubmitAnswer}
                  className="w-full btn-primary bg-success hover:shadow-lg hover:shadow-success/40"
                >
                  {currentQuestion === questions.length - 1
                    ? "✓ Submit Final Answer & Complete"
                    : "↓ Submit Answer & Next Question"}
                </button>
              </div>
            )}

            {!videoURL && !recording && (
              <div className="text-center py-8 bg-blue-50 rounded-lg border-2 border-blue-200 animate-in">
                <p className="text-gray-600 font-medium">
                  📢 Click "Start Recording" to begin your answer
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}