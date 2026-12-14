// Small colored pill showing a status (applications, offers, interviews, companies).
// Each status has its own color in components.css (status-badge--sent, status-badge--accepted...).

import { STATUS_LABELS } from "../utils/labels";

export default function StatusBadge({ status }) {
  return <span className={`status-badge status-badge--${status}`}>{STATUS_LABELS[status] || status}</span>;
}
