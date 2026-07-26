import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const replaceMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock })
}));

const getTokenMock = vi.fn();
vi.mock("@/lib/api", () => ({
  getToken: () => getTokenMock()
}));

import { useAuthGuard } from "@/hooks/useAuthGuard";

describe("useAuthGuard", () => {
  afterEach(() => {
    replaceMock.mockClear();
    getTokenMock.mockClear();
  });

  it("redirects to /login and stays not-ready when there is no token", async () => {
    getTokenMock.mockReturnValue(null);

    const { result } = renderHook(() => useAuthGuard());

    await waitFor(() => expect(replaceMock).toHaveBeenCalledWith("/login"));
    expect(result.current).toBe(false);
  });

  it("becomes ready without redirecting when a token is present", async () => {
    getTokenMock.mockReturnValue("a-real-token");

    const { result } = renderHook(() => useAuthGuard());

    await waitFor(() => expect(result.current).toBe(true));
    expect(replaceMock).not.toHaveBeenCalled();
  });
});
