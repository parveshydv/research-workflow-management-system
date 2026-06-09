import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import SubmissionCard from '../components/SubmissionCard';

export default function ReviewPage() {
  const { user } = useAuth();
  const [queue, setQueue] = useState([]);
  const [selected, setSelected] = useState(null);
  const [comments, setComments] = useState('');
  const [message, setMessage] = useState('');

  async function loadQueue() {
    const { data, error } = await supabase
      .from('submissions')
      .select('*')
      .in('status', ['submitted', 'in_review', 'changes_requested'])
      .order('submitted_at', { ascending: true });

    if (error) {
      setMessage(error.message);
      return;
    }

    setQueue(data);
  }

  useEffect(() => {
    loadQueue();
  }, []);

  async function review(action, newStatus) {
    if (!selected) return;

    const updatePayload = {
      status: newStatus,
      assigned_reviewer: user.id
    };

    const { error } = await supabase
      .from('submissions')
      .update(updatePayload)
      .eq('id', selected.id);

    if (error) {
      setMessage(error.message);
      return;
    }

    await supabase.from('approval_events').insert({
      submission_id: selected.id,
      actor_id: user.id,
      action,
      comments: comments || `Reviewer marked as ${newStatus}.`
    });

    setComments('');
    setSelected(null);
    await loadQueue();
  }

  return (
    <section>
      <h2>Review Queue</h2>
      {message && <p className="notice error">{message}</p>}

      <div className="two-column">
        <div className="list">
          {queue.map((submission) => (
            <SubmissionCard
              key={submission.id}
              submission={submission}
              onOpen={setSelected}
            />
          ))}
          {queue.length === 0 && <p className="empty">No items waiting for review.</p>}
        </div>

        <aside className="panel">
          {selected ? (
            <>
              <h3>{selected.title}</h3>
              <p>{selected.summary}</p>
              <textarea
                rows={6}
                placeholder="Reviewer comments"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
              />

              <div className="actions vertical">
                <button onClick={() => review('review_started', 'in_review')}>Mark In Review</button>
                <button onClick={() => review('changes_requested', 'changes_requested')}>Request Changes</button>
                <button className="primary" onClick={() => review('approved', 'approved')}>Approve</button>
                <button className="danger" onClick={() => review('rejected', 'rejected')}>Reject</button>
              </div>
            </>
          ) : (
            <p>Select a submission to review.</p>
          )}
        </aside>
      </div>
    </section>
  );
}
