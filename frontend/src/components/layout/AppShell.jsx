import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import styles from "./AppShell.module.css";

const navItems = [
  { to: "/dashboard", label: "לוח בקרה" },
  { to: "/users", label: "משתמשים" },
  { to: "/groups", label: "קבוצות" },
  { to: "/system-user", label: "משתמש מערכת" },
  { to: "/requests/current", label: "הבקשות שלי" },
  { to: "/requests/history", label: "היסטוריית בקשות" },
];

function AppShell() {
  const { user, isAdmin, logout } = useAuth();

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.brandBubble} />
          <div className={styles.brandWordmark}>
            <strong>Bubble</strong>
          </div>
        </div>

        <nav className={styles.nav}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive ? styles.navLinkActive : styles.navLink
              }
            >
              {item.label}
            </NavLink>
          ))}
          {isAdmin ? (
            <>
              <NavLink
                to="/admin/approvals"
                className={({ isActive }) =>
                  isActive ? styles.navLinkActive : styles.navLink
                }
              >
                אישורים ממתינים
              </NavLink>
              <NavLink
                to="/admin/history"
                className={({ isActive }) =>
                  isActive ? styles.navLinkActive : styles.navLink
                }
              >
                היסטוריית אישורים
              </NavLink>
            </>
          ) : null}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.userCard}>
            <span className={styles.userEyebrow}>מחובר כעת</span>
            <strong>{user?.name ?? user?.username}</strong>
            <p dir="ltr">@{user?.username}</p>
          </div>
          <button className={styles.logoutButton} onClick={logout} type="button">
            התנתקות
          </button>
        </div>
      </aside>

      <div className={styles.contentWrapper}>
        <main className={styles.main}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppShell;
