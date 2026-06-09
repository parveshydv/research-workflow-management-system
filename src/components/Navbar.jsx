import { LogOut } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Navbar({ page, setPage, profile }) {
  const isReviewer = profile?.role === 'reviewer' || profile?.role === 'admin';
  const isAdmin = profile?.role === 'admin';

  async function signOut() {
    await supabase.auth.signOut();
  }

  const items = [
    ['dashboard', 'Dashboard'],
    ['submissions', 'My Submissions'],
    ['new', 'New Submission'],
    ...(isReviewer ? [['review', 'Review Queue']] : []),
    ['reports', 'Reports'],
    ...(isAdmin ? [['admin', 'Admin']] : [])
  ];

  return (
    <header className="navbar">
      <div>
        <h1>Research Workflow</h1>
        <p>{profile?.full_name || profile?.email} · {profile?.role}</p>
      </div>

      <nav>
        {items.map(([key, label]) => (
          <button
            key={key}
            className={page === key ? 'active' : ''}
            onClick={() => setPage(key)}
          >
            {label}
          </button>
        ))}
        <button onClick={signOut} className="logout">
          <LogOut size={16} /> Sign out
        </button>
      </nav>
    </header>
  );
}
