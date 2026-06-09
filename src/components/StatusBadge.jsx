export default function StatusBadge({ status }) {
  const label = status.replaceAll('_', ' ');
  return <span className={`badge ${status}`}>{label}</span>;
}
