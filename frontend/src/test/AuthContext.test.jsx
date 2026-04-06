import { act, render, screen, waitFor } from "@testing-library/react";
import { AuthProvider, useAuth } from "../contexts/AuthContext";
import { clearStoredToken, setStoredToken } from "../utils/tokenStorage";
import { fetchCurrentUser, loginUser } from "../features/auth/authService";

vi.mock("../features/auth/authService", () => ({
  fetchCurrentUser: vi.fn(),
  loginUser: vi.fn(),
}));

function Harness() {
  const { isLoading, user, login, logout } = useAuth();

  return (
    <div>
      <span>{isLoading ? "loading" : user?.username ?? "anonymous"}</span>
      <button
        type="button"
        onClick={() => login({ username: "jdoe", password: "Password123!" })}
      >
        login
      </button>
      <button type="button" onClick={logout}>
        logout
      </button>
    </div>
  );
}

describe("AuthContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.cookie = "bubble.jwt=; Max-Age=0; Path=/; SameSite=Lax";
  });

  afterEach(() => {
    clearStoredToken();
  });

  test("restores a stored token and loads the current user", async () => {
    setStoredToken("saved-token");
    fetchCurrentUser.mockResolvedValue({
      username: "jdoe",
      name: "Jordan Doe",
      hierarchy: 2,
      sn: "1001",
      role: "user",
      active: true,
      groups: [],
    });

    render(
      <AuthProvider>
        <Harness />
      </AuthProvider>,
    );

    expect(await screen.findByText("jdoe")).toBeInTheDocument();
    expect(fetchCurrentUser).toHaveBeenCalledWith("saved-token");
  });

  test("stores login results and clears them on logout", async () => {
    loginUser.mockResolvedValue({
      access_token: "fresh-token",
      user: {
        username: "jdoe",
        name: "Jordan Doe",
        hierarchy: 2,
        sn: "1001",
        role: "user",
        active: true,
        groups: [],
      },
    });
    fetchCurrentUser.mockResolvedValue(null);

    render(
      <AuthProvider>
        <Harness />
      </AuthProvider>,
    );

    await waitFor(() => expect(screen.getByText("anonymous")).toBeInTheDocument());

    await act(async () => {
      screen.getByText("login").click();
    });

    expect(screen.getByText("jdoe")).toBeInTheDocument();
    expect(document.cookie).toContain("bubble.jwt=fresh-token");

    act(() => {
      screen.getByText("logout").click();
    });

    expect(screen.getByText("anonymous")).toBeInTheDocument();
    expect(document.cookie).not.toContain("bubble.jwt=");
  });
});
