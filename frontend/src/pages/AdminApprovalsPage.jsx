import SectionHeader from "../components/ui/SectionHeader";
import ApprovalsWorkspace from "../features/approvals/ApprovalsWorkspace";

function AdminApprovalsPage() {
  return (
    <section>
      <SectionHeader
        eyebrow="מנהל"
        title="אישורים ממתינים"
        description="סקירת בקשות פעילות וקבלת החלטה עליהן מתוך תיבת אישורים ממוקדת."
      />
      <ApprovalsWorkspace />
    </section>
  );
}

export default AdminApprovalsPage;
