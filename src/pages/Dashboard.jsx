import { FilePlus, ClipboardCheck, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Dashboard({ setPage }) {
  const { profile } = useAuth();

  return (
    <section>
      <h2>Dashboard</h2>
      <p className="muted">
        Welcome, {profile?.full_name || profile?.email}. Your current role is <strong>{profile?.role}</strong>.
      </p>

      <div className="grid">
        <button className="dashboard-card" onClick={() => setPage('new')}>
          <FilePlus />
          <h3>Create Submission</h3>
          <p>Start a new research workflow request.</p>
        </button>

        <button className="dashboard-card" onClick={() => setPage('submissions')}>
          <ClipboardCheck />
          <h3>Track Submissions</h3>
          <p>View draft, submitted, approved, and rejected items.</p>
        </button>

        <button className="dashboard-card" onClick={() => setPage('reports')}>
          <BarChart3 />
          <h3>Reports</h3>
          <p>Review workflow status counts and approval trends.</p>
        </button>
      </div>
    </section>
  );
}
