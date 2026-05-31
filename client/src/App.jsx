import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import HardwareCheck from "./pages/HardwareCheck";
import Interview from "./pages/Interview";
import Completed from "./pages/Completed";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import CandidateDetail from "./pages/CandidateDetail";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/hardware-check" element={<HardwareCheck />} />
        <Route path="/interview" element={<Interview />} />
        <Route path="/completed" element={<Completed />} />
        <Route path="/dashboard" element={<RecruiterDashboard />} />
        <Route path="/candidate/:id" element={<CandidateDetail />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;