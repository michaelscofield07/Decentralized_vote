import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Register from "./pages/Register";
import CreateProposal from "./pages/CreateProposal";
import Vote from "./pages/Vote";
import Results from "./pages/Results";
import Logs from "./pages/Logs";

function App() {
  return (
    <>
      <Navbar />
      <main className="bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/create" element={<CreateProposal />} />
          <Route path="/vote" element={<Vote />} />
          <Route path="/results" element={<Results />} />
          <Route path="/logs" element={<Logs />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
