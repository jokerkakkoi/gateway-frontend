import type { ComponentType } from "react";

export type StatusType = "online" | "delayed" | "offline";

export type FreshnessState = "fresh" | "stale" | "overdue";

export type ToneType = "success" | "warning" | "danger" | "neutral";

export interface Capability {
  id: string;
  name: string;
  category: string;
  endpoint: string;
  status: StatusType;
  latencyMs: number | null;
  checkIntervalSec: number;
  lastCheckedAt: string;
}

export interface DashboardEvent {
  id: string;
  type: string;
  capabilityName: string;
  endpoint: string;
  message: string;
  status: StatusType;
  occurredAt: string;
}

export interface DashboardSnapshot {
  lastSyncAt: Date;
  capabilities: Capability[];
  events: DashboardEvent[];
}

export interface StatusSummary {
  total: number;
  online: number;
  delayed: number;
  offline: number;
  onlineRate: number;
  abnormal: number;
}

export interface CapabilityFilters {
  status?: string;
  category?: string;
  search?: string;
}

export interface PaginatedCapabilities {
  items: Capability[];
  page: number;
  pageCount: number;
  pageSize: number;
  total: number;
}

export interface SchedulerRow {
  id: string;
  intervalSec: number;
  offsetPercent: number;
}

export interface SchedulerWindow {
  start: Date;
  end: Date;
  rows: SchedulerRow[];
}

export interface CapabilityTileMetric {
  id: "checked" | "latency" | "cadence";
  value: string;
}

export interface CapabilityTileDisplay {
  name: string;
  method: string;
  metrics: CapabilityTileMetric[];
}

export interface TimelineTick {
  time: Date;
  offsetPercent: number;
  status: StatusType;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type IconComponent = ComponentType<any>;

export interface StatusMetaEntry {
  label: string;
  tone: ToneType;
  icon: IconComponent;
}

export interface FreshnessMetaEntry {
  label: string;
  tone: ToneType;
}

export interface MetricIcons {
  checked: IconComponent;
  latency: IconComponent;
  cadence: IconComponent;
}

export type CapabilitySeedRow = [
  string, string, string, string, StatusType, number | null, number, number,
];

export type EventSeedRow = [
  string, string, string, string, StatusType, number,
];
