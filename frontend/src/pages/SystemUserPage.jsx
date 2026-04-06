import SectionHeader from "../components/ui/SectionHeader";
import SystemUserPanel from "../features/systemUsers/SystemUserPanel";

function SystemUserPage() {
  return (
    <section>
      <SectionHeader
        eyebrow="משתמשי מערכת"
        title="יצירת משתמש מערכת"
        description="שליחת בקשה ליצירת משתמש מערכת וצפייה במצב הבקשה במקום אחד."
      />
      <SystemUserPanel />
    </section>
  );
}

export default SystemUserPage;
