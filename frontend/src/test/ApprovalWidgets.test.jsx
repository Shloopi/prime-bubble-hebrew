import { render, screen } from "@testing-library/react";
import { ApprovalDetailCard } from "../features/approvals/ApprovalWidgets";

describe("ApprovalDetailCard", () => {
  test("shows applied backend output when a request contains result data", () => {
    render(
      <ApprovalDetailCard
        request={{
          id: "req-500",
          requester: "jdoe",
          target_name: "new.user",
          description: "Create user new.user",
          status: "approved",
          created_at: "2026-04-03T10:00:00Z",
          timeline: [],
          result: {
            route: "user/create_user",
            temporary_password: "UserTemp123!",
            created_username: "new.user",
          },
        }}
        emptyTitle="Empty"
        emptyDescription="Empty"
      />,
    );

    expect(screen.getByText("תוצאה לאחר יישום")).toBeInTheDocument();
    expect(screen.queryByText("user/create_user")).not.toBeInTheDocument();
    expect(screen.getByText("UserTemp123!")).toBeInTheDocument();
  });
});
