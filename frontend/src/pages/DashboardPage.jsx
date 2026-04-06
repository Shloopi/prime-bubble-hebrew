import SectionHeader from "../components/ui/SectionHeader";
import CurrentUserOverview from "../features/users/CurrentUserOverview";

function DashboardPage() {
  return (
    <section>
      <SectionHeader
        eyebrow="סקירה"
        title="לוח הבקרה של הסשן הנוכחי"
        description="כאן אפשר לראות את המשתמש המחובר ולעבור במהירות לאישורים, לקבוצות ולפעולות על חשבונות."
      />
      <CurrentUserOverview />
    </section>
  );
}

export default DashboardPage;
