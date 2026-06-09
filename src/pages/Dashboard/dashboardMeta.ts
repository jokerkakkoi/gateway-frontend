import {
  CheckCircle,
  ClockCounterClockwise,
  Pulse,
  Timer,
  WarningDiamond,
  XCircle,
} from "@phosphor-icons/react";
import type { FreshnessMetaEntry, MetricIcons, StatusMetaEntry } from "../../types";

export const statusMeta: Record<string, StatusMetaEntry> = {
  online: {
    label: "在线",
    tone: "success",
    icon: CheckCircle,
  },
  delayed: {
    label: "延迟",
    tone: "warning",
    icon: WarningDiamond,
  },
  offline: {
    label: "离线",
    tone: "danger",
    icon: XCircle,
  },
};

export const freshnessMeta: Record<string, FreshnessMetaEntry> = {
  fresh: {
    label: "新鲜",
    tone: "success",
  },
  stale: {
    label: "偏旧",
    tone: "warning",
  },
  overdue: {
    label: "过期",
    tone: "danger",
  },
};

export const timelineMinutes = 5;

export const tileMetricIcons: MetricIcons = {
  checked: ClockCounterClockwise,
  latency: Pulse,
  cadence: Timer,
};
