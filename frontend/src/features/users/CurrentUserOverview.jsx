import Card from "../../components/ui/Card";
import StatusBadge from "../../components/ui/StatusBadge";
import { useAuth } from "../../contexts/AuthContext";
import styles from "./CurrentUserOverview.module.css";

function CurrentUserOverview() {
  const { user } = useAuth();
  const groupCount = user?.groups?.length ?? 0;

  const stats = [
    { label: "שם תצוגה", value: user?.name ?? "לא ידוע" },
    { label: "שם משתמש", value: user?.username ?? "לא ידוע" },
    { label: "היררכיה", value: user?.hierarchy ?? "לא ידוע" },
    { label: "מספר תעודת זהות", value: user?.sn ?? "לא ידוע" },
  ];

  return (
    <div className={styles.dashboard}>
      <Card className={styles.hero} title="המשתמש הנוכחי">
        <div className={styles.heroTop}>
          <div className={styles.identityBlock}>
            <span className={styles.eyebrow}>סשן מחובר</span>
            <h3>{user?.name}</h3>
            <p dir="ltr">@{user?.username}</p>
          </div>
          <StatusBadge status={user?.active ? "active" : "disabled"} />
        </div>

        <div className={styles.highlights}>
          <div className={styles.highlightCard}>
            <span>היררכיה נוכחית</span>
            <strong dir="ltr">{user?.hierarchy ?? "-"}</strong>
          </div>
          <div className={styles.highlightCard}>
            <span>קבוצות משויכות</span>
            <strong>{groupCount}</strong>
          </div>
        </div>

        <div className={styles.statsGrid}>
          {stats.map((item) => (
            <div key={item.label} className={styles.stat}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>
      </Card>

      <div className={styles.sideColumn}>
        <Card title="חברות בקבוצות" className={styles.sideCard}>
          <div className={styles.groupList}>
            {user?.groups?.length ? (
              user.groups.map((group) => (
                <span key={group} className={styles.groupChip} dir="ltr">
                  {group}
                </span>
              ))
            ) : (
              <p className={styles.emptyText}>לא משויכות קבוצות.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default CurrentUserOverview;
