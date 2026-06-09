import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function ReportsPage() {
  const [rows, setRows] = useState([]);
  const [recentEvents, setRecentEvents] = useState([]);
  const [message, setMessage] = useState('');

  async function loadReports() {
    const reportResult = await supabase
      .from('submission_report')
      .select('*');

    if (reportResult.error) {
      setMessage(reportResult.error.message);
      return;
    }

    setRows(reportResult.data);

    const eventResult = await supabase
      .from('approval_events')
      .select('action, comments, created_at, submissions(title)')
      .order('created_at', { ascending: false })
      .limit(10);

    if (!eventResult.error) {
      setRecentEvents(eventResult.data);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  const total = rows.reduce((sum, row) => sum + row.total, 0);

  return (
    <section>
      <h2>Reports</h2>
      {message && <p className="notice error">{message}</p>}

      <div className="stats">
        <div className="stat-card">
          <span>Total Submissions</span>
          <strong>{total}</strong>
        </div>

        {rows.map((row) => (
          <div className="stat-card" key={row.status}>
            <span>{row.status.replaceAll('_', ' ')}</span>
            <strong>{row.total}</strong>
          </div>
        ))}
      </div>

      <h3>Recent Workflow Activity</h3>
      <div className="table">
        <div className="table-row table-head">
          <span>Project</span>
          <span>Action</span>
          <span>Comment</span>
          <span>Date</span>
        </div>

        {recentEvents.map((event, index) => (
          <div className="table-row" key={index}>
            <span>{event.submissions?.title || 'Unknown'}</span>
            <span>{event.action.replaceAll('_', ' ')}</span>
            <span>{event.comments}</span>
            <span>{new Date(event.created_at).toLocaleDateString()}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
