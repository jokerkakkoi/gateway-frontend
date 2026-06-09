import type { StatusSummary } from "../../../../types";

interface SidebarProps {
  autoRefresh: boolean;
  categories: string[];
  categoryCounts: Record<string, number>;
  categoryFilter: string;
  onCategoryChange: (category: string) => void;
  onRefreshIntervalChange: (interval: number) => void;
  onToggleAutoRefresh: () => void;
  onStatusChange: (status: string) => void;
  refreshInterval: number;
  statusFilter: string;
  summary: StatusSummary;
}

export function Sidebar({
  autoRefresh,
  categories,
  categoryCounts,
  categoryFilter,
  onCategoryChange,
  onRefreshIntervalChange,
  onToggleAutoRefresh,
  onStatusChange,
  refreshInterval,
  statusFilter,
  summary,
}: SidebarProps) {
  const statuses: [string, string, number][] = [
    ["all", "全部能力", summary.total],
    ["online", "在线", summary.online],
    ["delayed", "延迟", summary.delayed],
    ["offline", "离线", summary.offline],
  ];

  return (
    <aside className="side-panel">
      <section className="panel-section">
        <h2>能力分组</h2>
        <div className="status-list">
          {statuses.map(([status, label, count]) => (
            <button
              className={statusFilter === status ? "nav-row is-active" : "nav-row"}
              key={status}
              onClick={() => onStatusChange(status)}
              type="button"
            >
              <span className="nav-label">
                {status !== "all" && (
                  <span className={`status-dot status-${status}`} aria-hidden="true" />
                )}
                <span className="nav-text">{label}</span>
              </span>
              <strong className="count-pill">{count}</strong>
            </button>
          ))}
        </div>
      </section>

      <section className="panel-section category-section">
        <h2>分组</h2>
        <button
          className={categoryFilter === "all" ? "nav-row is-active" : "nav-row"}
          onClick={() => onCategoryChange("all")}
          type="button"
        >
          <span className="nav-label">
            <span className="nav-text">全部分组</span>
          </span>
          <strong className="count-pill">{summary.total}</strong>
        </button>
        {categories.map((category) => (
          <button
            className={categoryFilter === category ? "nav-row is-active" : "nav-row"}
            key={category}
            onClick={() => onCategoryChange(category)}
            type="button"
          >
            <span className="nav-label">
              <span className="nav-text">{category}</span>
            </span>
            <strong className="count-pill">{categoryCounts[category]}</strong>
          </button>
        ))}
      </section>

      <section className="panel-section refresh-section">
        <button
          aria-checked={autoRefresh}
          aria-label={autoRefresh ? "关闭自动刷新" : "开启自动刷新"}
          className="refresh-head refresh-toggle"
          onClick={onToggleAutoRefresh}
          role="switch"
          type="button"
        >
          <span>自动刷新</span>
          <span className={autoRefresh ? "switch is-on" : "switch"} aria-hidden="true" />
        </button>
        <label className="select-field">
          <span>刷新间隔</span>
          <select
            onChange={(event) => onRefreshIntervalChange(Number(event.target.value))}
            value={refreshInterval}
          >
            <option value={5}>5 秒</option>
            <option value={10}>10 秒</option>
            <option value={15}>15 秒</option>
            <option value={30}>30 秒</option>
          </select>
        </label>
      </section>
    </aside>
  );
}
