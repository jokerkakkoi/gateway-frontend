import type {
  Capability,
  CapabilityFilters,
  CapabilityTileDisplay,
  CapabilityTileMetric,
  FreshnessState,
  PaginatedCapabilities,
  SchedulerWindow,
  StatusSummary,
  TimelineTick,
} from "../types";

export function buildStatusSummary(capabilities: Capability[]): StatusSummary {
  const total = capabilities.length;
  const online = capabilities.filter((capability) => capability.status === "online").length;
  const delayed = capabilities.filter((capability) => capability.status === "delayed").length;
  const offline = capabilities.filter((capability) => capability.status === "offline").length;
  const onlineRate = total === 0 ? 0 : Number(((online / total) * 100).toFixed(1));

  return {
    total,
    online,
    delayed,
    offline,
    onlineRate,
    abnormal: delayed + offline,
  };
}

export function applyCapabilityFilters(capabilities: Capability[], filters: CapabilityFilters): Capability[] {
  const status = filters.status ?? "all";
  const category = filters.category ?? "all";
  const search = (filters.search ?? "").trim().toLowerCase();

  return capabilities.filter((capability) => {
    const statusMatches = status === "all" || capability.status === status;
    const categoryMatches = category === "all" || capability.category === category;
    const searchableText = [
      capability.id,
      capability.name,
      capability.category,
      capability.endpoint,
      capability.status,
    ]
      .join(" ")
      .toLowerCase();

    return statusMatches && categoryMatches && searchableText.includes(search);
  });
}

export function getFreshnessState(capability: Capability, now: Date = new Date()): FreshnessState {
  const lastChecked = new Date(capability.lastCheckedAt);
  const ageMs = Math.max(0, now.getTime() - lastChecked.getTime());
  const intervalMs = capability.checkIntervalSec * 1000;
  const ratio = intervalMs === 0 ? Number.POSITIVE_INFINITY : ageMs / intervalMs;

  if (ratio <= 1.5) {
    return "fresh";
  }

  if (ratio <= 2.5) {
    return "stale";
  }

  return "overdue";
}

export function getSchedulerWindow(capabilities: Capability[], options: { now: Date; minutes?: number }): SchedulerWindow {
  const now = options.now;
  const minutes = options.minutes ?? 5;
  const durationMs = minutes * 60 * 1000;
  const start = new Date(now.getTime() - durationMs);
  const end = new Date(now);

  return {
    start,
    end,
    rows: capabilities.map((capability) => {
      const lastChecked = new Date(capability.lastCheckedAt);
      const offset = ((lastChecked.getTime() - start.getTime()) / durationMs) * 100;

      return {
        id: capability.id,
        intervalSec: capability.checkIntervalSec,
        offsetPercent: clampPercentage(Number(offset.toFixed(1))),
      };
    }),
  };
}

export function getCapabilityCategories(capabilities: Capability[]): string[] {
  return [...new Set(capabilities.map((capability) => capability.category))];
}

export function getCategoryCounts(capabilities: Capability[]): Record<string, number> {
  return capabilities.reduce<Record<string, number>>((counts, capability) => {
    counts[capability.category] = (counts[capability.category] ?? 0) + 1;
    return counts;
  }, {});
}

export function paginateCapabilities(capabilities: Capability[], options: { page: number; pageSize: number }): PaginatedCapabilities {
  const pageSize = options.pageSize;
  const pageCount = Math.max(1, Math.ceil(capabilities.length / pageSize));
  const page = Math.min(pageCount, Math.max(1, options.page));
  const start = (page - 1) * pageSize;

  return {
    items: capabilities.slice(start, start + pageSize),
    page,
    pageCount,
    pageSize,
    total: capabilities.length,
  };
}

export function getResponsiveWallPageSize(viewportWidth: number): number {
  const width = Number.isFinite(viewportWidth) ? viewportWidth : 1440;

  if (width <= 720) {
    return 4;
  }

  if (width <= 960) {
    return 8;
  }

  return 16;
}

export function getCapabilityTileDisplay(capability: { name: string; endpoint: string; latencyMs?: number | null; checkIntervalSec?: number; lastCheckedAt?: string }, now: Date = new Date()): CapabilityTileDisplay {
  return {
    name: capability.name,
    method: capability.endpoint.split(" ")[0] || "",
    metrics: [
      {
        id: "checked",
        value: formatCompactRelativeSeconds(capability.lastCheckedAt ?? new Date().toISOString(), now),
      },
      {
        id: "latency",
        value: formatLatency(capability.latencyMs ?? null),
      },
      {
        id: "cadence",
        value: formatCadence(capability.checkIntervalSec ?? 0),
      },
    ],
  };
}

function formatCompactRelativeSeconds(date: string | Date, now: Date = new Date()): string {
  const diffSec = Math.max(0, Math.round((now.getTime() - new Date(date).getTime()) / 1000));

  if (diffSec < 60) {
    return `${diffSec}s`;
  }

  return `${Math.floor(diffSec / 60)}m`;
}

export function formatClock(date: Date | string): string {
  return new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "Asia/Hong_Kong",
  }).format(typeof date === "string" ? new Date(date) : date);
}

export function formatDateLine(date: Date | string): string {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    timeZone: "Asia/Hong_Kong",
  }).format(typeof date === "string" ? new Date(date) : date);
}

export function formatRelativeSeconds(date: string | Date, now: Date = new Date()): string {
  const diffSec = Math.max(0, Math.round((now.getTime() - new Date(date).getTime()) / 1000));

  if (diffSec < 60) {
    return `${diffSec}s 前`;
  }

  const minutes = Math.floor(diffSec / 60);
  const seconds = diffSec % 60;
  return `${minutes}m ${seconds}s 前`;
}

export function formatLatency(latencyMs: number | null): string {
  return latencyMs == null ? "--" : `${latencyMs}ms`;
}

export function formatCadence(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`;
  }

  const minutes = seconds / 60;
  return `${Number.isInteger(minutes) ? minutes : minutes.toFixed(1)}m`;
}

export function buildTimelineTicks(capability: Capability, window: SchedulerWindow): TimelineTick[] {
  const ticks: TimelineTick[] = [];
  const startMs = window.start.getTime();
  const endMs = window.end.getTime();
  const durationMs = endMs - startMs;
  const intervalMs = capability.checkIntervalSec * 1000;

  if (intervalMs <= 0 || durationMs <= 0) {
    return ticks;
  }

  for (
    let tickMs = new Date(capability.lastCheckedAt).getTime();
    tickMs >= startMs;
    tickMs -= intervalMs
  ) {
    if (tickMs <= endMs) {
      ticks.push({
        time: new Date(tickMs),
        offsetPercent: clampPercentage(Number((((tickMs - startMs) / durationMs) * 100).toFixed(1))),
        status: capability.status,
      });
    }
  }

  return ticks.reverse();
}

function clampPercentage(value: number): number {
  return Math.min(100, Math.max(0, value));
}
