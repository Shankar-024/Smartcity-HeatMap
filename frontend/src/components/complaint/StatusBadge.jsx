export function StatusBadge({ status }) {
  const m = {
    'Pending':     'badge-pending',
    'In Progress': 'badge-progress',
    'Resolved':    'badge-resolved',
    'Rejected':    'badge-rejected',
  }
  const icons = {
    'Pending': '○', 'In Progress': '◑', 'Resolved': '●', 'Rejected': '✕'
  }
  return <span className={`badge ${m[status] || 'badge-pending'}`}><span>{icons[status]}</span>{status}</span>
}

export function PriorityBadge({ priority }) {
  const m = {
    'Low': 'badge-low', 'Medium': 'badge-medium',
    'High': 'badge-high', 'Critical': 'badge-critical',
  }
  return <span className={`badge ${m[priority] || 'badge-medium'}`}>{priority}</span>
}

export default StatusBadge
