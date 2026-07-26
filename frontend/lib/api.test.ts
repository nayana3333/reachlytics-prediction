import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch, clearToken, getToken, setToken } from "@/lib/api";

function mockFetchOnce(response: Partial<Response> & { json?: () => Promise<unknown> }) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({}),
    ...response
  } as Response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("token storage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("returns null when no token has been set", () => {
    expect(getToken()).toBeNull();
  });

  it("round-trips a token through setToken/getToken", () => {
    setToken("abc123");
    expect(getToken()).toBe("abc123");
  });

  it("removes the token on clearToken", () => {
    setToken("abc123");
    clearToken();
    expect(getToken()).toBeNull();
  });
});

describe("apiFetch", () => {
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it("does not attach an Authorization header when no token is stored", async () => {
    const fetchMock = mockFetchOnce({ json: async () => ({ ok: true }) });

    await apiFetch("/api/simulations");

    const headers = fetchMock.mock.calls[0][1].headers as Headers;
    expect(headers.has("Authorization")).toBe(false);
  });

  it("attaches a Bearer Authorization header when a token is stored", async () => {
    setToken("my-token");
    const fetchMock = mockFetchOnce({ json: async () => ({ ok: true }) });

    await apiFetch("/api/simulations");

    const headers = fetchMock.mock.calls[0][1].headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer my-token");
  });

  it("sets Content-Type: application/json for a plain object body", async () => {
    const fetchMock = mockFetchOnce({ json: async () => ({ ok: true }) });

    await apiFetch("/api/auth/login", { method: "POST", body: JSON.stringify({ email: "a@b.com" }) });

    const headers = fetchMock.mock.calls[0][1].headers as Headers;
    expect(headers.get("Content-Type")).toBe("application/json");
  });

  it("does not set Content-Type for a FormData body, so the browser can set the multipart boundary", async () => {
    const fetchMock = mockFetchOnce({ json: async () => ({ ok: true }) });

    await apiFetch("/api/videos/upload", { method: "POST", body: new FormData() });

    const headers = fetchMock.mock.calls[0][1].headers as Headers;
    expect(headers.has("Content-Type")).toBe(false);
  });

  it("resolves with the parsed JSON body on a successful response", async () => {
    mockFetchOnce({ json: async () => ({ id: "sim-1", status: "queued" }) });

    const result = await apiFetch<{ id: string; status: string }>("/api/simulations");

    expect(result).toEqual({ id: "sim-1", status: "queued" });
  });

  it("throws the backend's detail message on a non-ok response", async () => {
    mockFetchOnce({ ok: false, json: async () => ({ detail: "Invalid credentials" }) });

    await expect(apiFetch("/api/auth/login")).rejects.toThrow("Invalid credentials");
  });

  it("falls back to a generic message when the error body isn't valid JSON", async () => {
    mockFetchOnce({
      ok: false,
      json: async () => {
        throw new Error("not json");
      }
    });

    await expect(apiFetch("/api/auth/login")).rejects.toThrow("Request failed");
  });
});
