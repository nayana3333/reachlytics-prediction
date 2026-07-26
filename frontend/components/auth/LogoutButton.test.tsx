import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

const pushMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock })
}));

const clearTokenMock = vi.fn();
vi.mock("@/lib/api", () => ({
  clearToken: () => clearTokenMock()
}));

import { LogoutButton } from "@/components/auth/LogoutButton";

describe("LogoutButton", () => {
  it("clears the stored token and navigates to /login when clicked", async () => {
    const user = userEvent.setup();
    render(<LogoutButton />);

    await user.click(screen.getByRole("button", { name: "Log out" }));

    expect(clearTokenMock).toHaveBeenCalledTimes(1);
    expect(pushMock).toHaveBeenCalledWith("/login");
  });
});
