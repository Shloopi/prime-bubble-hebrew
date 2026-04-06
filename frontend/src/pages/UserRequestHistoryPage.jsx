import SectionHeader from "../components/ui/SectionHeader";
import UserRequestsWorkspace from "../features/requests/UserRequestsWorkspace";

function UserRequestHistoryPage() {
  return (
    <section>
      <SectionHeader
        eyebrow="בקשות"
        title="היסטוריית הבקשות שלי"
        description="צפייה בבקשות קודמות בתוך תצוגה מסודרת שלא גולשת מעבר למסך."
      />
      <UserRequestsWorkspace mode="history" />
    </section>
  );
}

export default UserRequestHistoryPage;
