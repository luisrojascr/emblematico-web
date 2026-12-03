import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { createClient } = vi.hoisted(() => ({ createClient: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createClient }));

import { loadStayBoard } from "./board";

type Row = Record<string, unknown>;

/** Minimal stand-in for the Supabase query builder: eq/neq filters, newest first, limit. */
function fakeClient(tables: Record<string, Row[]>) {
  return {
    from(table: string) {
      let rows = [...(tables[table] ?? [])];
      const query = {
        select: () => query,
        eq: (column: string, value: unknown) => {
          rows = rows.filter((row) => row[column] === value);
          return query;
        },
        neq: (column: string, value: unknown) => {
          rows = rows.filter((row) => row[column] !== value);
          return query;
        },
        order: (column: string, options?: { ascending?: boolean }) => {
          const direction = options?.ascending === false ? -1 : 1;
          rows.sort((a, b) => String(a[column]).localeCompare(String(b[column])) * direction);
          return query;
        },
        limit: (count: number) => {
          rows = rows.slice(0, count);
          return query;
        },
        maybeSingle: async () => ({ data: rows[0] ?? null, error: null }),
        then: (resolve: (value: { data: Row[]; error: null }) => unknown) =>
          resolve({ data: rows, error: null }),
      };
      return query;
    },
  };
}

const BUSINESS = "22222222-2222-4222-8222-222222222222";
const STAY = "33333333-3333-4333-8333-333333333333";

function request(index: number, status: string): Row {
  const id = `44444444-4444-4444-8444-${String(index).padStart(12, "0")}`;
  return {
    id,
    stay_id: STAY,
    business_id: BUSINESS,
    kind: "towels",
    requested_time: null,
    note: "",
    status,
    // Later index = newer request.
    created_at: new Date(Date.UTC(2026, 10, 1) + index * 60_000).toISOString(),
  };
}

describe("loadStayBoard", () => {
  beforeEach(() => createClient.mockReset());

  it("keeps an old pending request even when many newer ones were answered", async () => {
    const answered = Array.from({ length: 250 }, (_, i) => request(i + 1, "approved"));
    createClient.mockResolvedValue(
      fakeClient({ stays: [], stay_requests: [request(0, "pending"), ...answered], property_access: [] }),
    );

    const board = await loadStayBoard(BUSINESS);

    const pending = board?.requests.filter((r) => r.status === "pending") ?? [];
    expect(pending.map((r) => r.id)).toEqual([request(0, "pending").id]);
    // Answered history stays capped.
    expect(board?.requests.filter((r) => r.status !== "pending")).toHaveLength(200);
  });
});
