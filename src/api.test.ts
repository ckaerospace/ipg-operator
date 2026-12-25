import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiFetch, CeaWaitError, isTransientWakeError, lastingCeaError, watchCeaHealth } from "./api";
import { CEA_WAIT_FAIL } from "./wait";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("CEA wait failures", () => {
  it("treats Safari Load failed and gateway wake statuses as transient", () => {
    expect(isTransientWakeError(new TypeError("Load failed"))).toBe(true);
    expect(isTransientWakeError(new TypeError("Failed to fetch"))).toBe(true);
    expect(isTransientWakeError(new ApiError("Bad Gateway", 502))).toBe(true);
    expect(isTransientWakeError(new ApiError("unavailable", 503))).toBe(true);
    expect(isTransientWakeError(new ApiError("pinj out of range", 422))).toBe(false);
    expect(isTransientWakeError(new ApiError("missing", 404))).toBe(false);
  });

  it("keeps a real solver error and hides a raw fetch failure", () => {
    const solver = new ApiError("CEA rocket exit MW is invalid", 500);
    expect(lastingCeaError(solver)).toBe(solver);
    expect(lastingCeaError(new TypeError("Load failed")).message).toBe(CEA_WAIT_FAIL);
    expect(lastingCeaError(new ApiError("<html>Bad Gateway</html>", 502)).message).toBe(CEA_WAIT_FAIL);
  });
});

describe("apiFetch wake retry", () => {
  it("retries a Load failed wake miss and then returns the solve", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Load failed"))
      .mockResolvedValueOnce(jsonResponse({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    const onSlow = vi.fn();

    await expect(apiFetch("/api/solve", { method: "POST", body: "{}" }, onSlow, { waitMs: 2000, retryDelayMs: 10 })).resolves.toEqual({
      ok: true,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(onSlow).toHaveBeenCalled();
  });

  it("retries a 503 while the CEA server wakes", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ detail: "Bad Gateway" }, 503))
      .mockResolvedValueOnce(jsonResponse({ hinj: 23 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(apiFetch("/api/characteristics", { method: "POST", body: "{}" }, undefined, { waitMs: 2000, retryDelayMs: 10 })).resolves.toEqual({
      hinj: 23,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not retry a 422 solver rejection", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ detail: "pinj out of range" }, 422));
    vi.stubGlobal("fetch", fetchMock);

    await expect(apiFetch("/api/solve", { method: "POST", body: "{}" }, undefined, { waitMs: 2000, retryDelayMs: 10 })).rejects.toMatchObject({
      status: 422,
      message: "pinj out of range",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("shows a clear CEA server error after the wait budget", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError("Load failed"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(apiFetch("/api/solve", { method: "POST", body: "{}" }, undefined, { waitMs: 40, retryDelayMs: 10 })).rejects.toSatisfy(
      (err: unknown) => err instanceof CeaWaitError && err.message === CEA_WAIT_FAIL,
    );
    expect(fetchMock.mock.calls.length).toBeGreaterThan(1);
  });
});

describe("CEA health watch", () => {
  it("reports awake only after GET /api/health succeeds", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Load failed"))
      .mockResolvedValueOnce(jsonResponse({ detail: "waking" }, 503))
      .mockResolvedValueOnce(jsonResponse({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    const ac = new AbortController();
    let awake = false;

    await watchCeaHealth(ac.signal, () => {
      awake = true;
    }, 10);

    expect(awake).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain("/api/health");
  });
});

