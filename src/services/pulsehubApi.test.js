import { describe, expect, it } from "vitest";
import { fetchDashboardSnapshot, refreshDashboardSnapshot } from "./pulsehubApi.js";

describe("pulsehubApi", () => {
  it("fetches dashboard snapshots through a mock request boundary", async () => {
    const now = new Date("2026-06-08T12:00:00.000Z");

    const snapshot = await fetchDashboardSnapshot({ now });

    expect(snapshot.lastSyncAt).toEqual(now);
    expect(snapshot.capabilities).toHaveLength(24);
    expect(snapshot.events).toHaveLength(10);
    expect(snapshot.capabilities[0]).toMatchObject({
      id: "user-query",
      status: "online",
      checkIntervalSec: 10,
    });
  });

  it("refreshes dashboard snapshots through a mock request boundary", async () => {
    const firstNow = new Date("2026-06-08T12:00:00.000Z");
    const nextNow = new Date("2026-06-08T12:00:12.000Z");
    const snapshot = await fetchDashboardSnapshot({ now: firstNow });

    const refreshedSnapshot = await refreshDashboardSnapshot(snapshot, { now: nextNow });

    expect(refreshedSnapshot.lastSyncAt).toEqual(nextNow);
    expect(refreshedSnapshot.capabilities[0].lastCheckedAt).toBe(nextNow.toISOString());
    expect(refreshedSnapshot.events).toBe(snapshot.events);
  });
});
