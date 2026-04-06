import SectionHeader from "../components/ui/SectionHeader";
import GroupsManager from "../features/groups/GroupsManager";

function GroupsPage() {
  return (
    <section>
      <SectionHeader
        eyebrow="קבוצות"
        title="ניהול קבוצות"
        description="צפייה בחברויות קיימות ושליחת בקשות לשינויים בקבוצות."
      />
      <GroupsManager />
    </section>
  );
}

export default GroupsPage;
