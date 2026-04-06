import SectionHeader from "../components/ui/SectionHeader";
import UserActionsPanel from "../features/users/UserActionsPanel";

function UsersPage() {
  return (
    <section>
      <SectionHeader
        eyebrow="משתמשים"
        title="ניהול משתמשים"
        description="יצירת משתמשים, בקשות לשינוי היררכיה, איפוס סיסמה וניהול פעולות על חשבונות."
      />
      <UserActionsPanel />
    </section>
  );
}

export default UsersPage;
