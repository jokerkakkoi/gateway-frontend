import { createInitialSnapshot, refreshSnapshot } from "./mock/pulsehubMockData.js";

function mockRequest(factory) {
  // Keep this mock transport synchronous so the dashboard keeps first-render data.
  return factory();
}

export function fetchDashboardSnapshot({ now = new Date() } = {}) {
  return mockRequest(() => createInitialSnapshot(now));
}

export function refreshDashboardSnapshot(snapshot, { now = new Date() } = {}) {
  return mockRequest(() => refreshSnapshot(snapshot, now));
}
