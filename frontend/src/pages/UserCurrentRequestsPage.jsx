import SectionHeader from "../components/ui/SectionHeader";
import UserRequestsWorkspace from "../features/requests/UserRequestsWorkspace";

function UserCurrentRequestsPage() {
  return (
    <section>
      <SectionHeader
        eyebrow="בקשות"
        title="הבקשות הממתינות שלי"
        description="מעקב אחר הבקשות שעדיין נמצאות בתהליך האישור."
      />
      <UserRequestsWorkspace mode="current" />
    </section>
  );
}

export default UserCurrentRequestsPage;
