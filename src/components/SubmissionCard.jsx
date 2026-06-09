import StatusBadge from './StatusBadge';

export default function SubmissionCard({ submission, onSubmit, onOpen }) {
  return (
    <article className="card">
      <div className="card-header">
        <div>
          <h3>{submission.title}</h3>
          <p>{submission.study_code} · {submission.department}</p>
        </div>
        <StatusBadge status={submission.status} />
      </div>

      <p className="summary">{submission.summary}</p>

      <div className="meta">
        <span>PI: {submission.principal_investigator}</span>
        <span>Risk: {submission.risk_level}</span>
      </div>

      <div className="actions">
        {onOpen && <button onClick={() => onOpen(submission)}>View</button>}
        {onSubmit && ['draft', 'changes_requested'].includes(submission.status) && (
          <button className="primary" onClick={() => onSubmit(submission)}>
            Submit for Review
          </button>
        )}
      </div>
    </article>
  );
}
