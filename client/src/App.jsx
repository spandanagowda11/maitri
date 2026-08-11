import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Mood from './pages/Mood';
import Chat from './pages/Chat';
import Journal from './pages/Journal';
import Exercises from './pages/Exercises';
import Vitals from './pages/Vitals';
import StressRelief from './pages/StressRelief';
import Reflections from './pages/Reflections';
import Profile from './pages/Profile';

export default function App() {
  const { loading } = useAuth();

  if (loading) {
    return <div className="boot-screen">Maitri is powering up…</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/mood" element={<Mood />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/exercises" element={<Exercises />} />
        <Route path="/vitals" element={<Vitals />} />
        <Route path="/stress-relief" element={<StressRelief />} />
        <Route path="/reflections" element={<Reflections />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
