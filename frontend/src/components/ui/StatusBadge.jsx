import { classNames } from "../../utils/classNames";
import styles from "./StatusBadge.module.css";

const statusLabels = {
  pending: "ממתין",
  approved: "אושר",
  declined: "נדחה",
  active: "פעיל",
  disabled: "מושבת",
  success: "הושלם",
  error: "שגיאה",
  unknown: "לא ידוע",
};

function StatusBadge({ status, className }) {
  const normalized = String(status || "unknown").toLowerCase();

  return (
    <span className={classNames(styles.badge, styles[normalized], className)}>
      {statusLabels[normalized] ?? status}
    </span>
  );
}

export default StatusBadge;
