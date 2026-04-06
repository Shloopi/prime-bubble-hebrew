import { act, renderHook } from "@testing-library/react";
import { useUserActions } from "../features/users/useUserActions";
import {
  fetchHierarchyOptions,
  disableUser,
  requestChangeHierarchy,
  requestCreateUser,
  requestEnableUser,
  resetCurrentPassword,
} from "../features/users/usersService";

vi.mock("../contexts/AuthContext", () => ({
  useAuth: () => ({ isAdmin: true }),
}));

vi.mock("../features/users/usersService", () => ({
  requestCreateUser: vi.fn(),
  fetchHierarchyOptions: vi.fn(),
  resetCurrentPassword: vi.fn(),
  requestChangeHierarchy: vi.fn(),
  requestEnableUser: vi.fn(),
  disableUser: vi.fn(),
}));

describe("useUserActions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchHierarchyOptions.mockResolvedValue({
      hierarchies: ["Operations, CorpUsers"],
    });
  });

  test("submits a create-user request and stores the response", async () => {
    requestCreateUser.mockResolvedValue({
      message: "User creation request submitted.",
      request: { id: "req-1", status: "pending", created_at: "2026-04-03T10:00:00Z" },
    });

    const { result } = renderHook(() => useUserActions());

    act(() => {
      result.current.createForm.updateField("username", "new.user");
      result.current.createForm.updateField("hierarchy", "Operations, CorpUsers");
      result.current.createForm.updateField("sn", "500100001");
      result.current.createForm.updateField("reason", "New onboarding request.");
    });

    await act(async () => {
      await result.current.submitCreateUser({ preventDefault() {} });
    });

    expect(requestCreateUser).toHaveBeenCalledWith({
      username: "new.user",
      hierarchy: "Operations, CorpUsers",
      sn: "500100001",
      reason: "New onboarding request.",
    });
    expect(result.current.createAction.data.request.id).toBe("req-1");
  });

  test("can trigger other user operations through the service layer", async () => {
    requestChangeHierarchy.mockResolvedValue({ message: "Hierarchy change request submitted." });
    requestEnableUser.mockResolvedValue({ message: "Enable user request submitted." });
    resetCurrentPassword.mockResolvedValue({ message: "Password reset completed." });
    disableUser.mockResolvedValue({ message: "User jdoe disabled." });

    const { result } = renderHook(() => useUserActions());

    act(() => {
      result.current.hierarchyForm.updateField(
        "hierarchy",
        "CloudOps, CorpUsers",
      );
      result.current.hierarchyForm.updateField("reason", "Temporary elevation for rollout.");
      result.current.enableForm.updateField("username", "disabled.user");
      result.current.enableForm.updateField("reason", "Access should be restored.");
      result.current.disableForm.updateField("username", "jdoe");
      result.current.disableForm.updateField("reason", "Account should be suspended.");
    });

    await act(async () => {
      await result.current.submitHierarchyChange({ preventDefault() {} });
      await result.current.submitEnableUser({ preventDefault() {} });
      await result.current.submitPasswordReset();
      await result.current.submitDisableUser({ preventDefault() {} });
    });

    expect(requestChangeHierarchy).toHaveBeenCalledWith({
      hierarchy: "CloudOps, CorpUsers",
      reason: "Temporary elevation for rollout.",
    });
    expect(requestEnableUser).toHaveBeenCalledWith({
      username: "disabled.user",
      reason: "Access should be restored.",
    });
    expect(resetCurrentPassword).toHaveBeenCalled();
    expect(disableUser).toHaveBeenCalledWith({
      username: "jdoe",
      reason: "Account should be suspended.",
    });
  });
});
