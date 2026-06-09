import type { DashboardSnapshot } from "../types";
import { createInitialSnapshot, refreshSnapshot } from "./mock/pulsehubMockData";

function mockRequest<T>(factory: () => T): T {
  return factory();
}

export function fetchDashboardSnapshot({ now = new Date() }: { now?: Date } = {}): DashboardSnapshot {
  return mockRequest(() => createInitialSnapshot(now));
}

export function refreshDashboardSnapshot(snapshot: DashboardSnapshot, { now = new Date() }: { now?: Date } = {}): DashboardSnapshot {
  return mockRequest(() => refreshSnapshot(snapshot, now));
}
