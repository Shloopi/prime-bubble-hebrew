import SectionHeader from "../components/ui/SectionHeader";
import ApprovalHistoryWorkspace from "../features/approvals/ApprovalHistoryWorkspace";

function AdminApprovalHistoryPage() {
  return (
    <section>
      <SectionHeader
        eyebrow="מנהל"
        title="היסטוריית אישורים"
        description="צפייה בבקשות שטופלו בנפרד מתור האישורים הפעיל."
      />
      <ApprovalHistoryWorkspace />
    </section>
  );
}

export default AdminApprovalHistoryPage;
