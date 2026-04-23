import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import LoginSignup from './pages/LoginSignup';
import Dashboard from './pages/Dashboard';
import { CustomCursor } from './components/ui/CustomCursor';
import { AmbientBlobs } from './components/ui/AmbientBlobs';
import { ProgressBar } from './components/ui/ProgressBar';

function App() {
  return (
    <Router>
      <CustomCursor />
      <AmbientBlobs />
      <ProgressBar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<LoginSignup />} />
        <Route path="/signup" element={<LoginSignup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
