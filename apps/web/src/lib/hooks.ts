"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError, errorMessage } from "./api";
import { readCachedResource, requestResource } from "./resource-requests";

export type Resource<T> = {
  data: T | undefined;
  error: ApiError | Error | null;
  loading: boolean;
  reload: () => Promise<void>;
};

/** Shares identical in-flight GETs and briefly reuses reseller catalog reads. */
export function useResource<T>(path: string | null): Resource<T> {
  const [result, setResult] = useState<{
    path: string;
    data: T | undefined;
    error: ApiError | Error | null;
    loading: boolean;
  }>();
  const current = useRef(path);
  const sequence = useRef(0);
  current.current = path;

  const load = useCallback(async (force: boolean) => {
    if (!path) return;
    const request = ++sequence.current;
    const update = () => current.current === path && sequence.current === request;
    const cached = force ? undefined : readCachedResource<T>(path);
    if (cached !== undefined) {
      setResult({ path, data: cached, error: null, loading: false });
      return;
    }

    setResult((previous) => ({
      path,
      data: previous?.path === path ? previous.data : undefined,
      error: null,
      loading: true,
    }));
    try {
      const data = await requestResource(path, () => api.get<T>(path), force);
      if (update()) setResult({ path, data, error: null, loading: false });
    } catch (err) {
      if (!update()) return;
      const denied = err instanceof ApiError && (err.status === 401 || err.status === 403);
      setResult((previous) => ({
        path,
        data: !denied && previous?.path === path ? previous.data : undefined,
        error: err as Error,
        loading: false,
      }));
    }
  }, [path]);

  useEffect(() => {
    void load(false);
    return () => { sequence.current += 1; };
  }, [load]);

  const reload = useCallback(() => load(true), [load]);
  const active = path === result?.path ? result : undefined;
  const data = active ? active.data : readCachedResource<T>(path);
  return {
    data,
    error: active?.error ?? null,
    loading: active?.loading ?? (Boolean(path) && data === undefined),
    reload,
  };
}

/** Runs a mutation while blocking duplicate submissions and exposing a readable error. */
export function useAction<A extends unknown[], R>(fn: (...args: A) => Promise<R>, onDone?: (result: R) => void | Promise<void>) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const inFlight = useRef(false);

  const run = useCallback(
    async (...args: A): Promise<R | undefined> => {
      if (inFlight.current) return undefined;
      inFlight.current = true;
      setPending(true);
      setError(null);
      setMessage(null);
      try {
        const result = await fn(...args);
        await onDone?.(result);
        return result;
      } catch (err) {
        setError(errorMessage(err));
        return undefined;
      } finally {
        inFlight.current = false;
        setPending(false);
      }
    },
    [fn, onDone],
  );

  return { run, pending, error, message, setMessage, setError };
}

/** Reads a form into a plain object; blank inputs are omitted so optional schema fields stay undefined. */
export function formValues(form: HTMLFormElement): Record<string, string> {
  const out: Record<string, string> = {};
  new FormData(form).forEach((v, k) => {
    if (typeof v === "string" && v.trim() !== "") out[k] = v.trim();
  });
  return out;
}

export const toInt = (v: string | undefined) => (v === undefined || v === "" ? undefined : Number.parseInt(v, 10));
