import { Broadcast, Pause } from "@phosphor-icons/react";
import { formatClock, formatDateLine } from "../../../../utils/dashboardModel";
import type { StatusSummary } from "../../../../types";

interface HeaderProps {
  autoRefresh: boolean;
  lastSyncAt: Date;
  now: Date;
  onToggleLive: () => void;
  summary: StatusSummary;
}

export function Header({ autoRefresh, lastSyncAt, now, onToggleLive, summary }: HeaderProps) {
  const metrics = [
    {
      label: "全局在线率",
      value: `${summary.onlineRate}%`,
      tone: "success",
    },
    {
      label: "能力总数",
      value: summary.total,
      trend: "所有原子能力",
      tone: "neutral",
    },
    {
      label: "异常数",
      value: summary.delayed,
      trend: "延迟或异常",
      tone: "warning",
    },
    {
      label: "离线数",
      value: summary.offline,
      trend: "不可用",
      tone: "danger",
    },
    {
      label: "最后数据同步",
      value: formatClock(lastSyncAt),
      trend: "已同步",
      tone: "neutral",
    },
  ];

  return (
    <header className="topbar">
      <div className="brand-block">
        <div className="brand-title">Pulsehub</div>
        <button
          className={`live-pill ${autoRefresh ? "is-live" : "is-paused"}`}
          onClick={onToggleLive}
          type="button"
        >
          {autoRefresh ? <Broadcast size={15} weight="fill" /> : <Pause size={15} weight="fill" />}
          {autoRefresh ? "LIVE" : "PAUSED"}
        </button>
      </div>

      <div className="metrics-strip">
        {metrics.map((metric) => (
          <div className={`metric metric-${metric.tone}`} key={metric.label}>
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
            {"trend" in metric && metric.trend && <small>{metric.trend}</small>}
          </div>
        ))}
      </div>

      <div className="clock-block">
        <strong>{formatClock(now)}</strong>
        <span>{formatDateLine(now)}</span>
      </div>
    </header>
  );
}
