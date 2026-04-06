import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import UserActionsPanel from "../features/users/UserActionsPanel";
import GroupsManager from "../features/groups/GroupsManager";
import SystemUserPanel from "../features/systemUsers/SystemUserPanel";
import ApprovalsWorkspace from "../features/approvals/ApprovalsWorkspace";
import {
  fetchHierarchyOptions,
  disableUser,
  requestChangeHierarchy,
  requestCreateUser,
  requestEnableUser,
  resetCurrentPassword,
} from "../features/users/usersService";
import {
  fetchGroups,
  requestAddUserToGroup,
  requestChangeGroupOwner,
  requestCreateGroup,
  requestRemoveUserFromGroup,
} from "../features/groups/groupsService";
import { createSystemUser } from "../features/systemUsers/systemUsersService";
import {
  approveRequest,
  declineRequest,
  fetchApprovalHistory,
  fetchPendingApprovals,
} from "../features/approvals/approvalsService";

vi.mock("../contexts/AuthContext", () => ({
  useAuth: () => ({
    isAdmin: true,
    user: {
      username: "aadmin",
      name: "Ariel Admin",
      hierarchy: "IdentityAdmins, Privileged",
      sn: "9001",
      role: "admin",
      active: true,
      groups: ["bubble-admins"],
    },
  }),
}));

vi.mock("../features/users/usersService", () => ({
  requestCreateUser: vi.fn(),
  fetchHierarchyOptions: vi.fn(),
  resetCurrentPassword: vi.fn(),
  requestChangeHierarchy: vi.fn(),
  requestEnableUser: vi.fn(),
  disableUser: vi.fn(),
}));

vi.mock("../features/groups/groupsService", () => ({
  fetchGroups: vi.fn(),
  requestCreateGroup: vi.fn(),
  requestAddUserToGroup: vi.fn(),
  requestRemoveUserFromGroup: vi.fn(),
  requestChangeGroupOwner: vi.fn(),
}));

vi.mock("../features/systemUsers/systemUsersService", () => ({
  createSystemUser: vi.fn(),
}));

vi.mock("../features/approvals/approvalsService", () => ({
  fetchPendingApprovals: vi.fn(),
  fetchApprovalHistory: vi.fn(),
  approveRequest: vi.fn(),
  declineRequest: vi.fn(),
}));

describe("Bubble feature flows", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchGroups.mockResolvedValue({ groups: [] });
    requestAddUserToGroup.mockResolvedValue({ message: "ok", request: { id: "add-1", status: "pending", created_at: "2026-04-03T10:00:00Z" } });
    requestRemoveUserFromGroup.mockResolvedValue({ message: "ok", request: { id: "remove-1", status: "pending", created_at: "2026-04-03T10:00:00Z" } });
    requestChangeGroupOwner.mockResolvedValue({ message: "ok", request: { id: "owner-1", status: "pending", created_at: "2026-04-03T10:00:00Z" } });
    requestEnableUser.mockResolvedValue({ message: "ok", request: { id: "enable-1", status: "pending", created_at: "2026-04-03T10:00:00Z" } });
    requestChangeHierarchy.mockResolvedValue({ message: "ok", request: { id: "hier-1", status: "pending", created_at: "2026-04-03T10:00:00Z" } });
    fetchHierarchyOptions.mockResolvedValue({
      hierarchies: [
        "Operations, CorpUsers",
        "CloudOps, CorpUsers",
      ],
    });
    resetCurrentPassword.mockResolvedValue({ message: "Password reset completed.", new_password: "Reset123!" });
    disableUser.mockResolvedValue({ message: "User disabled." });
  });

  test("shows create-user request confirmation", async () => {
    requestCreateUser.mockResolvedValue({
      message: "User creation request submitted.",
      request: { id: "req-101", status: "pending", created_at: "2026-04-03T10:00:00Z" },
    });

    render(<UserActionsPanel />);

    const form = screen.getByLabelText("שם משתמש").closest("form");
    const cardQueries = within(form);

    fireEvent.change(cardQueries.getByLabelText("שם משתמש"), {
      target: { value: "new.user" },
    });
    fireEvent.click(cardQueries.getByRole("button", { name: "היררכיה" }));
    fireEvent.click(await screen.findByRole("button", { name: "Operations, CorpUsers" }));
    fireEvent.change(cardQueries.getByLabelText("מספר סידורי"), {
      target: { value: "500100001" },
    });
    fireEvent.change(screen.getByLabelText("למה הפעולה הזו נדרשת?"), {
      target: { value: "New onboarding request." },
    });
    fireEvent.click(cardQueries.getByRole("button", { name: "שלח בקשה ליצירת משתמש" }));

    await waitFor(() => {
      expect(requestCreateUser).toHaveBeenCalledWith({
        username: "new.user",
        hierarchy: "Operations, CorpUsers",
        sn: "500100001",
        reason: "New onboarding request.",
      });
    });
  });

  test("shows create-group request confirmation", async () => {
    requestCreateGroup.mockResolvedValue({
      message: "Group creation request submitted.",
      request: { id: "req-202", status: "pending", created_at: "2026-04-03T10:00:00Z" },
    });

    render(<GroupsManager />);

    await waitFor(() => expect(fetchGroups).toHaveBeenCalled());
    const groupForm = screen.getByPlaceholderText("bubble-ops").closest("form");
    const cardQueries = within(groupForm);

    fireEvent.change(cardQueries.getByLabelText("שם קבוצה"), {
      target: { value: "bubble-ops" },
    });
    fireEvent.change(cardQueries.getByLabelText("בעלים של הקבוצה"), {
      target: { value: "mmanager" },
    });
    fireEvent.change(screen.getByLabelText("למה הפעולה הזו נדרשת?"), {
      target: { value: "New operations group is needed." },
    });
    fireEvent.click(cardQueries.getByRole("button", { name: "שלח בקשה ליצירת קבוצה" }));

    await waitFor(() => {
      expect(requestCreateGroup).toHaveBeenCalledWith({
        group_name: "bubble-ops",
        group_owner: "mmanager",
        reason: "New operations group is needed.",
      });
    });
  });

  test("shows submitted system user request status", async () => {
    createSystemUser.mockResolvedValue({
      message: "System user request submitted.",
      request: {
        id: "svc-101",
        target_name: "MTRsysU1001",
        status: "pending",
        created_at: "2026-04-03T10:00:00Z",
      },
    });

    render(<SystemUserPanel />);

    fireEvent.change(screen.getByPlaceholderText("Format: MTRsysUXXXX"), {
      target: { value: "MTRsysU1001" },
    });
    fireEvent.change(screen.getByLabelText("למה הפעולה הזו נדרשת?"), {
      target: { value: "Needed for integration monitoring." },
    });
    fireEvent.click(screen.getByRole("button", { name: "שלח בקשה ליצירת משתמש מערכת" }));

    expect(await screen.findByText("MTRsysU1001")).toBeInTheDocument();
    expect(screen.getByText("svc-101")).toBeInTheDocument();
  });

  test("approves a selected admin request", async () => {
    fetchPendingApprovals.mockResolvedValue({
      requests: [
        {
          id: "req-303",
          description: "Create user new.user",
          requester: "jdoe",
          target_name: "new.user",
          target_type: "user",
          status: "pending",
          created_at: "2026-04-03T10:00:00Z",
          timeline: [],
        },
      ],
    });
    fetchApprovalHistory.mockResolvedValue({ requests: [] });
    approveRequest.mockResolvedValue({ message: "Request approved." });
    declineRequest.mockResolvedValue({ message: "Request declined." });

    render(<ApprovalsWorkspace />);

    const requestMatches = await screen.findAllByText("Create user new.user");
    expect(requestMatches.length).toBeGreaterThan(0);
    fireEvent.click(screen.getByText("אישור"));

    await waitFor(() => {
      expect(approveRequest).toHaveBeenCalledWith("req-303");
    });
  });
});
