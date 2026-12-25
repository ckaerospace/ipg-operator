import type { CharacteristicsResponse, Mixture, SolveMode, SolveResponse } from "./types";
import { CEA_WAIT_FAIL, CEA_WAIT_MS } from "./wait";

export const API_BASE: string = (import.meta.env.VITE_API as string | undefined) ?? "https://ipg-cea-api.onrender.com";

const WAKE_MS = 1400;
const RETRY_DELAY_MS = 800;
const RETRY_DELAY_MAX_MS = 4000;

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export class CeaWaitError extends Error {
  constructor(message = CEA_WAIT_FAIL) {
    super(message);
    this.name = "CeaWaitError";
  }
}

export type ApiWaitOpts = {
  waitMs?: number;
  retryDelayMs?: number;
};

async function parseBody(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { detail: text };
  }
}

function detailMessage(body: unknown): string {
  if (!body || typeof body !== "object") return "Request failed";
  const d = (body as { detail?: unknown }).detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d) && d[0] && typeof d[0] === "object" && "msg" in d[0]) {
    return String((d[0] as { msg: string }).msg);
  }
  return "Request failed";
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function isMissingEndpoint(err: unknown): boolean {
  return err instanceof ApiError && (err.status === 404 || err.status === 405);
}

export function isTransientWakeError(err: unknown): boolean {
  if (err instanceof CeaWaitError) return true;
  if (err instanceof ApiError) {
    return err.status === 408 || err.status === 425 || err.status === 429 || err.status === 502 || err.status === 503 || err.status === 504;
  }
  if (err instanceof Error && err.name === "AbortError") return true;
  if (err instanceof TypeError) return true;
  if (err instanceof Error) {
    const msg = err.message.toLowerCase();
    return (
      msg.includes("load failed") ||
      msg.includes("failed to fetch") ||
      msg.includes("networkerror") ||
      msg.includes("network request failed") ||
      msg.includes("fetch failed")
    );
  }
  return false;
}

export function lastingCeaError(err: unknown): Error {
  if (err instanceof ApiError && err.status >= 400 && err.status < 500 && err.status !== 408 && err.status !== 425 && err.status !== 429) {
    return err;
  }
  if (err instanceof ApiError && err.status === 500) {
    const msg = err.message.trim();
    if (msg && msg !== "Request failed" && !/^</.test(msg) && msg.length < 240) return err;
  }
  if (err instanceof CeaWaitError) return err;
  return new CeaWaitError();
}

async function apiFetchOnce<T>(path: string, init: RequestInit, signal: AbortSignal, onSlow?: () => void): Promise<T> {
  const wake = setTimeout(() => onSlow?.(), WAKE_MS);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      signal,
      headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
    });
    const body = await parseBody(res);
    if (!res.ok) {
      throw new ApiError(detailMessage(body), res.status);
    }
    return body as T;
  } finally {
    clearTimeout(wake);
  }
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit,
  onSlow?: () => void,
  opts?: ApiWaitOpts,
): Promise<T> {
  const waitMs = opts?.waitMs ?? CEA_WAIT_MS;
  const retryDelayMs = opts?.retryDelayMs ?? RETRY_DELAY_MS;
  const started = Date.now();
  let lastErr: unknown;
  let attempt = 0;

  while (Date.now() - started < waitMs) {
    attempt += 1;
    const remaining = waitMs - (Date.now() - started);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), remaining);
    try {
      return await apiFetchOnce<T>(path, init, ctrl.signal, onSlow);
    } catch (e) {
      lastErr = e;
      if (!isTransientWakeError(e)) throw e;
      onSlow?.();
      const pause = Math.min(RETRY_DELAY_MAX_MS, retryDelayMs * attempt);
      if (Date.now() - started + pause >= waitMs) break;
      await delay(pause);
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastingCeaError(lastErr);
}

export type SolveBody = {
  mode: SolveMode;
  plume_mode: string;
  mixture: Mixture;
  basis: "mole";
  d_c_mm: number;
  d_t_mm: number;
  d_e_mm: number;
  nozzle_name: string;
  pinj_Pa: number;
  hinj_MJ_kg?: number;
  mdot_mg_s?: number;
  nx: number;
  ny: number;
  p_tank_Pa?: number;
  probe_x_m?: number;
  probe_r_mm?: number;
  probe_Tw_K?: number;
};

export async function postSolve(body: SolveBody, onSlow?: () => void, opts?: ApiWaitOpts): Promise<SolveResponse> {
  try {
    return await apiFetch<SolveResponse>("/api/solve", { method: "POST", body: JSON.stringify(body) }, onSlow, opts);
  } catch (e) {
    if (e instanceof ApiError && e.status === 422 && body.probe_x_m != null) {
      const { probe_x_m: _x, probe_r_mm: _r, probe_Tw_K: _t, ...rest } = body;
      return apiFetch<SolveResponse>("/api/solve", { method: "POST", body: JSON.stringify(rest) }, onSlow, opts);
    }
    throw e;
  }
}

export type CharBody = {
  pinj_ref_Pa: number;
  mixture: Mixture;
  basis: "mole";
  d_c_mm: number;
  d_t_mm: number;
  d_e_mm: number;
  nozzle_name: string;
  n_h: number;
  hinj_min?: number;
  hinj_max?: number;
};

export function postCharacteristics(body: CharBody, onSlow?: () => void, opts?: ApiWaitOpts): Promise<CharacteristicsResponse> {
  return apiFetch<CharacteristicsResponse>(
    "/api/characteristics",
    { method: "POST", body: JSON.stringify(body) },
    onSlow,
    opts,
  );
}

export async function ceaHealthAnswered(signal?: AbortSignal): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/health`, { method: "GET", signal });
    return res.ok;
  } catch {
    return false;
  }
}

export async function watchCeaHealth(signal: AbortSignal, onAwake: () => void, pollMs = 800): Promise<void> {
  while (!signal.aborted) {
    if (await ceaHealthAnswered(signal)) {
      if (!signal.aborted) onAwake();
      return;
    }
    await delay(pollMs);
  }
}
