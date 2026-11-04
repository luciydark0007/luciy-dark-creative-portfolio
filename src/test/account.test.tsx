import { renderHook, waitFor, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { AccountProvider, useAccountField } from "@/lib/account";
import type { ReactNode } from "react";

const mock = vi.hoisted(() => ({ user: { id: "account-a" }, listener: undefined as undefined | ((event: string) => void), rows: new Map<string, unknown>(), writes: [] as unknown[] }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  auth: { getUser: async () => ({ data: { user: mock.user } }), onAuthStateChange: (listener: (event: string) => void) => { mock.listener = listener; return { data: { subscription: { unsubscribe: vi.fn() } } }; } },
  from: () => ({ select: (field: string) => ({ eq: (_: string, id: string) => ({ maybeSingle: async () => ({ data: { [field]: mock.rows.get(id) ?? null }, error: null }) }) }), upsert: async (row: { user_id: string; portfolio?: unknown }) => { mock.writes.push(row); mock.rows.set(row.user_id, row.portfolio); return { error: null }; } }),
} }));
const initial = ["default"];
const valid = (v: unknown): v is string[] => Array.isArray(v);
const onChange = () => {};
const wrapper = ({ children }: { children: ReactNode }) => <AccountProvider onChange={onChange}>{children}</AccountProvider>;
describe("Account persistence", () => {
  beforeEach(() => { mock.user = { id: "account-a" }; mock.rows.clear(); mock.writes = []; localStorage.clear(); });
  it("saves and restores edits after returning", async () => {
    const first = renderHook(() => useAccountField("portfolio", "test-key", initial, valid), { wrapper });
    await waitFor(() => expect(first.result.current.loaded).toBe(true));
    await act(async () => { await first.result.current.save(["saved project"]); });
    first.unmount();
    const returning = renderHook(() => useAccountField("portfolio", "test-key", initial, valid), { wrapper });
    await waitFor(() => expect(returning.result.current.value).toEqual(["saved project"]));
  });
  it("retains an empty portfolio instead of restoring defaults", async () => {
    mock.rows.set("account-a", []);
    const hook = renderHook(() => useAccountField("portfolio", "test-key", initial, valid), { wrapper });
    await waitFor(() => expect(hook.result.current.loaded).toBe(true));
    expect(hook.result.current.value).toEqual([]);
  });
  it("never imports guest data into a signed-in account", async () => {
    localStorage.setItem("test-key", JSON.stringify(["guest private"]));
    const hook = renderHook(() => useAccountField("portfolio", "test-key", initial, valid), { wrapper });
    await waitFor(() => expect(hook.result.current.loaded).toBe(true));
    expect(hook.result.current.value).toEqual(["default"]);
    expect(mock.writes).toEqual([]);
  });
  it("restores only the next account's data when switching", async () => {
    mock.rows.set("account-a", ["A private"]); mock.rows.set("account-b", ["B private"]);
    const hook = renderHook(() => useAccountField("portfolio", "test-key", initial, valid), { wrapper });
    await waitFor(() => expect(hook.result.current.value).toEqual(["A private"]));
    await act(async () => { mock.user = { id: "account-b" }; mock.listener?.("SIGNED_IN"); });
    await waitFor(() => expect(hook.result.current.value).toEqual(["B private"]));
  });
});