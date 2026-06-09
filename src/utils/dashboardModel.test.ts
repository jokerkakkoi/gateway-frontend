import { describe, expect, it } from "vitest";
import {
  applyCapabilityFilters,
  buildStatusSummary,
  getFreshnessState,
  getSchedulerWindow,
  getCapabilityTileDisplay,
  paginateCapabilities,
  getResponsiveWallPageSize,
} from "./dashboardModel";
import type { Capability } from "../types";

const capabilities: Capability[] = [
  {
    id: "user-query",
    name: "用户查询",
    category: "用户相关",
    endpoint: "GET /api/v1/users",
    status: "online",
    latencyMs: 28,
    checkIntervalSec: 10,
    lastCheckedAt: "2026-06-08T11:59:55.000Z",
  },
  {
    id: "avatar-upload",
    name: "用户头像上传",
    category: "用户相关",
    endpoint: "POST /api/v1/users/avatar",
    status: "delayed",
    latencyMs: 812,
    checkIntervalSec: 60,
    lastCheckedAt: "2026-06-08T11:57:10.000Z",
  },
  {
    id: "pay-callback",
    name: "支付回调接收",
    category: "支付相关",
    endpoint: "POST /api/v1/pay/callback",
    status: "offline",
    latencyMs: null,
    checkIntervalSec: 5,
    lastCheckedAt: "2026-06-08T11:58:20.000Z",
  },
];

describe("buildStatusSummary", () => {
  it("counts atomic capability statuses and derives the online rate", () => {
    expect(buildStatusSummary(capabilities)).toEqual({
      total: 3,
      online: 1,
      delayed: 1,
      offline: 1,
      onlineRate: 33.3,
      abnormal: 2,
    });
  });
});

describe("applyCapabilityFilters", () => {
  it("filters independent capabilities by status, category, and search text", () => {
    const result = applyCapabilityFilters(capabilities, {
      status: "delayed",
      category: "用户相关",
      search: "avatar",
    });

    expect(result.map((capability) => capability.id)).toEqual([
      "avatar-upload",
    ]);
  });
});

describe("getFreshnessState", () => {
  it("marks checks fresh, stale, or overdue relative to each capability cadence", () => {
    const now = new Date("2026-06-08T12:00:00.000Z");

    expect(getFreshnessState(capabilities[0], now)).toBe("fresh");
    expect(getFreshnessState(capabilities[1], now)).toBe("overdue");
    expect(
      getFreshnessState(
        {
          ...capabilities[1],
          lastCheckedAt: "2026-06-08T11:58:10.000Z",
        },
        now,
      ),
    ).toBe("stale");
  });
});

describe("getSchedulerWindow", () => {
  it("keeps uneven backend schedules visible in a shared timeline", () => {
    const window = getSchedulerWindow(capabilities, {
      now: new Date("2026-06-08T12:00:00.000Z"),
      minutes: 5,
    });

    expect(window).toEqual({
      start: new Date("2026-06-08T11:55:00.000Z"),
      end: new Date("2026-06-08T12:00:00.000Z"),
      rows: [
        { id: "user-query", intervalSec: 10, offsetPercent: 98.3 },
        { id: "avatar-upload", intervalSec: 60, offsetPercent: 43.3 },
        { id: "pay-callback", intervalSec: 5, offsetPercent: 66.7 },
      ],
    });
  });
});

describe("paginateCapabilities", () => {
  it("keeps the big-screen wall to four rows of four cards", () => {
    const items: Capability[] = Array.from({ length: 24 }, (_, index) => ({
      id: `capability-${index + 1}`,
      name: "",
      category: "",
      endpoint: "",
      status: "online" as const,
      latencyMs: null,
      checkIntervalSec: 10,
      lastCheckedAt: "",
    }));

    const page = paginateCapabilities(items, { page: 1, pageSize: 16 });

    expect(page.items).toHaveLength(16);
    expect(page.total).toBe(24);
    expect(page.page).toBe(1);
    expect(page.pageCount).toBe(2);
  });
});

describe("getResponsiveWallPageSize", () => {
  it("keeps each viewport to four rows of capability cards", () => {
    expect(getResponsiveWallPageSize(1440)).toBe(16);
    expect(getResponsiveWallPageSize(960)).toBe(8);
    expect(getResponsiveWallPageSize(720)).toBe(4);
  });
});

describe("getCapabilityTileDisplay", () => {
  it("keeps capability tiles compact by showing method without full endpoint URL", () => {
    const display = getCapabilityTileDisplay({
      name: "用户查询",
      endpoint: "GET /api/v1/users",
    });

    expect(display.name).toBe("用户查询");
    expect(display.method).toBe("GET");
  });

  it("returns icon-friendly metric values without text labels", () => {
    const display = getCapabilityTileDisplay(
      {
        name: "用户查询",
        endpoint: "GET /api/v1/users",
        latencyMs: 28,
        checkIntervalSec: 10,
        lastCheckedAt: "2026-06-08T11:59:55.000Z",
      },
      new Date("2026-06-08T12:00:00.000Z"),
    );

    expect(display.metrics).toEqual([
      { id: "checked", value: "5s" },
      { id: "latency", value: "28ms" },
      { id: "cadence", value: "10s" },
    ]);
    expect(display.metrics.map((metric) => metric.value).join(" ")).not.toMatch(
      /最近|延迟|周期|前/,
    );
  });

  it("rounds checked age to a short value for dense dashboard tiles", () => {
    const display = getCapabilityTileDisplay(
      {
        name: "用户头像上传",
        endpoint: "POST /api/v1/users/avatar",
        latencyMs: 812,
        checkIntervalSec: 60,
        lastCheckedAt: "2026-06-08T11:57:34.000Z",
      },
      new Date("2026-06-08T12:00:00.000Z"),
    );

    expect(display.metrics).toEqual([
      { id: "checked", value: "2m" },
      { id: "latency", value: "812ms" },
      { id: "cadence", value: "1m" },
    ]);
  });
});
