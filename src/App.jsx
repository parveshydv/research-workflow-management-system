import { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import SubmissionsPage from './pages/SubmissionsPage';
import NewSubmissionPage from './pages/NewSubmissionPage';
import ReviewPage from './pages/ReviewPage';
import ReportsPage from './pages/ReportsPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  const { user, profile, loading } = useAuth();
  const [page, setPage] = useState('dashboard');

  if (loading) {
    return <main className="centered">Loading...</main>;
  }

  if (!user) {
    return <AuthPage />;
  }

  function renderPage() {
    if (page === 'dashboard') return <Dashboard setPage={setPage} />;
    if (page === 'submissions') return <SubmissionsPage setPage={setPage} />;
    if (page === 'new') return <NewSubmissionPage setPage={setPage} />;
    if (page === 'review') return <ReviewPage />;
    if (page === 'reports') return <ReportsPage />;
    if (page === 'admin') return <AdminPage />;
    return <Dashboard setPage={setPage} />;
  }

  return (
    <div>
      <Navbar page={page} setPage={setPage} profile={profile} />
      <main className="container">
        {renderPage()}
      </main>
    </div>
  );
}
