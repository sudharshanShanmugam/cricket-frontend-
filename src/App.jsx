import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { useAuth } from './lib/auth.jsx';
import AdminHome from './pages/AdminHome.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import MatchForm from './pages/MatchForm.jsx';
import MatchPage from './pages/MatchPage.jsx';
import Scorer from './pages/Scorer.jsx';
import Teams from './pages/Teams.jsx';

function Private({ children }) {
  const { isAdmin } = useAuth();
  const location = useLocation();
  return isAdmin ? children : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/match/:id" element={<MatchPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<Private><AdminHome /></Private>} />
        <Route path="/admin/teams" element={<Private><Teams /></Private>} />
        <Route path="/admin/matches/new" element={<Private><MatchForm /></Private>} />
        <Route path="/admin/matches/:id/edit" element={<Private><MatchForm /></Private>} />
        <Route path="/admin/matches/:id/score" element={<Private><Scorer /></Private>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
