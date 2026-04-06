import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/layout/ProtectedRoute";
import AppShell from "../components/layout/AppShell";
import LoginPage from "../pages/LoginPage";
import DashboardPage from "../pages/DashboardPage";
import UsersPage from "../pages/UsersPage";
import GroupsPage from "../pages/GroupsPage";
import SystemUserPage from "../pages/SystemUserPage";
import AdminApprovalsPage from "../pages/AdminApprovalsPage";
import AdminApprovalHistoryPage from "../pages/AdminApprovalHistoryPage";
import UserCurrentRequestsPage from "../pages/UserCurrentRequestsPage";
import UserRequestHistoryPage from "../pages/UserRequestHistoryPage";

function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="groups" element={<GroupsPage />} />
        <Route path="system-user" element={<SystemUserPage />} />
        <Route path="requests/current" element={<UserCurrentRequestsPage />} />
        <Route path="requests/history" element={<UserRequestHistoryPage />} />
        <Route
          path="admin/approvals"
          element={
            <ProtectedRoute requireAdmin>
              <AdminApprovalsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/history"
          element={
            <ProtectedRoute requireAdmin>
              <AdminApprovalHistoryPage />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default AppRouter;
