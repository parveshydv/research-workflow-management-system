import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import SubmissionCard from '../components/SubmissionCard';

export default function SubmissionsPage() {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState([]);
  const [message, setMessage] = useState('');

  async function loadSubmissions() {
    const { data, error } = await supabase
      .from('submissions')
      .select('*')
      .eq('created_by', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    setSubmissions(data);
  }

  useEffect(() => {
    loadSubmissions();
  }, []);

  async function submitForReview(submission) {
    const { error } = await supabase
      .from('submissions')
      .update({
        status: 'submitted',
        submitted_at: new Date().toISOString()
      })
      .eq('id', submission.id);

    if (error) {
      setMessage(error.message);
      return;
    }

    await supabase.from('approval_events').insert({
      submission_id: submission.id,
      actor_id: user.id,
      action: 'submitted',
      comments: 'Submitted for review.'
    });

    await loadSubmissions();
  }

  return (
    <section>
      <h2>My Submissions</h2>
      {message && <p className="notice error">{message}</p>}

      <div className="list">
        {submissions.map((submission) => (
          <SubmissionCard
            key={submission.id}
            submission={submission}
            onSubmit={submitForReview}
          />
        ))}
      </div>

      {submissions.length === 0 && <p className="empty">No submissions yet.</p>}
    </section>
  );
}
