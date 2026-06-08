import { useEffect, useMemo, useState } from "react";
import {
  ArrowCounterClockwise,
  ArrowsClockwise,
  Broadcast,
  CalendarDots,
  CheckCircle,
  ClockCounterClockwise,
  Database,
  Funnel,
  MagnifyingGlass,
  Pause,
  Pulse,
  SquaresFour,
  Timer,
  WarningDiamond,
  X,
  XCircle,
} from "@phosphor-icons/react";
import {
  applyCapabilityFilters,
  buildStatusSummary,
  buildTimelineTicks,
  formatCadence,
  formatClock,
  formatDateLine,
  formatRelativeSeconds,
  getCapabilityCategories,
  getCategoryCounts,
  getCapabilityTileDisplay,
  getFreshnessState,
  getResponsiveWallPageSize,
  getSchedulerWindow,
  paginateCapabilities,
} from "./dashboardModel.js";
import { createInitialSnapshot, refreshSnapshot } from "./mockData.js";

const statusMeta = {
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

const freshnessMeta = {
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

const timelineMinutes = 5;
const tileMetricIcons = {
  checked: ClockCounterClockwise,
  latency: Pulse,
  cadence: Timer,
};

function getCurrentWallPageSize() {
  if (typeof window === "undefined") {
    return getResponsiveWallPageSize(1440);
  }

  return getResponsiveWallPageSize(window.innerWidth);
}

export function App() {
  const [now, setNow] = useState(() => new Date());
  const [snapshot, setSnapshot] = useState(() => createInitialSnapshot(new Date()));
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [eventFilter, setEventFilter] = useState("all");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(5);
  const [selectedCapabilityId, setSelectedCapabilityId] = useState("pay-callback");
  const [wallPage, setWallPage] = useState(1);
  const [wallPageSize, setWallPageSize] = useState(getCurrentWallPageSize);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    function handleResize() {
      setWallPageSize((current) => {
        const next = getCurrentWallPageSize();
        return next === current ? current : next;
      });
    }

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!autoRefresh) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setSnapshot((current) => refreshSnapshot(current, new Date()));
    }, refreshInterval * 1000);

    return () => window.clearInterval(timer);
  }, [autoRefresh, refreshInterval]);

  const summary = useMemo(
    () => buildStatusSummary(snapshot.capabilities),
    [snapshot.capabilities],
  );
  const categoryCounts = useMemo(
    () => getCategoryCounts(snapshot.capabilities),
    [snapshot.capabilities],
  );
  const categories = useMemo(
    () => getCapabilityCategories(snapshot.capabilities),
    [snapshot.capabilities],
  );
  const filteredCapabilities = useMemo(
    () =>
      applyCapabilityFilters(snapshot.capabilities, {
        status: statusFilter,
        category: categoryFilter,
        search,
      }),
    [categoryFilter, search, snapshot.capabilities, statusFilter],
  );
  const paginatedCapabilities = useMemo(
    () =>
      paginateCapabilities(filteredCapabilities, {
        page: wallPage,
        pageSize: wallPageSize,
      }),
    [filteredCapabilities, wallPage, wallPageSize],
  );
  const filteredEvents = useMemo(() => {
    if (eventFilter === "abnormal") {
      return snapshot.events.filter((event) => event.status !== "online");
    }

    if (eventFilter === "recover") {
      return snapshot.events.filter((event) => event.type === "恢复");
    }

    return snapshot.events;
  }, [eventFilter, snapshot.events]);
  const timelineCapabilities = useMemo(
    () =>
      snapshot.capabilities
        .filter((capability) =>
          [
            "user-query",
            "order-cancel",
            "pay-callback",
            "inventory-hold",
            "product-detail",
            "avatar-upload",
          ].includes(capability.id),
        )
        .slice(0, 6),
    [snapshot.capabilities],
  );
  const schedulerWindow = useMemo(
    () =>
      getSchedulerWindow(timelineCapabilities, {
        now,
        minutes: timelineMinutes,
      }),
    [now, timelineCapabilities],
  );
  const selectedCapability =
    snapshot.capabilities.find((capability) => capability.id === selectedCapabilityId) ??
    snapshot.capabilities[0];

  function handleToggleAutoRefresh() {
    setAutoRefresh((value) => !value);
  }

  function handleRefresh() {
    setSnapshot((current) => refreshSnapshot(current, new Date()));
  }

  function handleResetFilters() {
    setStatusFilter("all");
    setCategoryFilter("all");
    setSearch("");
    setWallPage(1);
  }

  useEffect(() => {
    setWallPage(1);
  }, [categoryFilter, search, statusFilter, wallPageSize]);

  return (
    <main className="dashboard-shell">
      <Header
        autoRefresh={autoRefresh}
        lastSyncAt={snapshot.lastSyncAt}
        now={now}
        onToggleLive={handleToggleAutoRefresh}
        summary={summary}
      />

      <section className="dashboard-grid" aria-label="Pulsehub capability monitor">
        <Sidebar
          autoRefresh={autoRefresh}
          categories={categories}
          categoryCounts={categoryCounts}
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          onRefreshIntervalChange={setRefreshInterval}
          onToggleAutoRefresh={handleToggleAutoRefresh}
          onStatusChange={setStatusFilter}
          refreshInterval={refreshInterval}
          statusFilter={statusFilter}
          summary={summary}
        />

        <CapabilityWall
          capabilities={paginatedCapabilities.items}
          now={now}
          onPageChange={setWallPage}
          onRefresh={handleRefresh}
          onResetFilters={handleResetFilters}
          onSearch={setSearch}
          onSelect={setSelectedCapabilityId}
          onStatusChange={setStatusFilter}
          onCategoryChange={setCategoryFilter}
          search={search}
          selectedCapabilityId={selectedCapability?.id}
          statusFilter={statusFilter}
          categoryFilter={categoryFilter}
          categories={categories}
          pagination={paginatedCapabilities}
        />

        <EventPanel
          eventFilter={eventFilter}
          events={filteredEvents}
          now={now}
          onEventFilterChange={setEventFilter}
          selectedCapability={selectedCapability}
        />
      </section>

      <SchedulerTimeline
        capabilities={timelineCapabilities}
        now={now}
        schedulerWindow={schedulerWindow}
      />
    </main>
  );
}

function Header({ autoRefresh, lastSyncAt, now, onToggleLive, summary }) {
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
            {metric.trend && <small>{metric.trend}</small>}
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

function Sidebar({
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
}) {
  const statuses = [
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

function CapabilityWall({
  capabilities,
  categories,
  categoryFilter,
  now,
  onCategoryChange,
  onPageChange,
  onRefresh,
  onResetFilters,
  onSearch,
  onSelect,
  onStatusChange,
  search,
  selectedCapabilityId,
  statusFilter,
  pagination,
}) {
  const hasActiveFilters =
    statusFilter !== "all" || categoryFilter !== "all" || search.trim() !== "";

  return (
    <section className="wall-panel">
      <div className="wall-toolbar">
        <div className="section-title">
          <SquaresFour size={20} weight="duotone" />
          <h1>原子能力状态墙</h1>
          <span className="count-pill">{pagination.total}</span>
        </div>

        <div className="toolbar-controls">
          <button
            aria-label="重置所有筛选"
            className="filter-reset-button"
            disabled={!hasActiveFilters}
            onClick={onResetFilters}
            title="重置所有筛选"
            type="button"
          >
            <ArrowCounterClockwise size={16} weight="bold" />
          </button>

          <label className="compact-select">
            <Funnel size={15} />
            <select
              onChange={(event) => onStatusChange(event.target.value)}
              value={statusFilter}
            >
              <option value="all">全部状态</option>
              <option value="online">在线</option>
              <option value="delayed">延迟</option>
              <option value="offline">离线</option>
            </select>
          </label>

          <label className="compact-select">
            <Database size={15} />
            <select
              onChange={(event) => onCategoryChange(event.target.value)}
              value={categoryFilter}
            >
              <option value="all">全部分组</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <div className="search-field">
            <MagnifyingGlass size={17} />
            <input
              aria-label="搜索能力名"
              onChange={(event) => onSearch(event.target.value)}
              placeholder="能力名"
              value={search}
            />
            {search ? (
              <button
                aria-label="清空搜索"
                className="search-clear-button"
                onClick={() => onSearch("")}
                title="清空搜索"
                type="button"
              >
                <X size={14} weight="bold" />
              </button>
            ) : null}
          </div>

          <button className="icon-button" onClick={onRefresh} title="立即同步" type="button">
            <ArrowsClockwise size={18} weight="bold" />
          </button>
        </div>
      </div>

      <div className="capability-grid">
        {capabilities.map((capability) => (
          <CapabilityTile
            capability={capability}
            key={capability.id}
            now={now}
            onSelect={onSelect}
            selected={selectedCapabilityId === capability.id}
          />
        ))}
      </div>

      <div className="wall-footer">
        <span>
          共 {pagination.total} 项 · 第 {pagination.page}/{pagination.pageCount} 页
        </span>
        <div className="pager">
          <button
            disabled={pagination.page <= 1}
            onClick={() => onPageChange(pagination.page - 1)}
            type="button"
          >
            上一页
          </button>
          {Array.from({ length: pagination.pageCount }, (_, index) => index + 1).map(
            (page) => (
              <button
                className={page === pagination.page ? "is-active" : ""}
                key={page}
                onClick={() => onPageChange(page)}
                type="button"
              >
                {page}
              </button>
            ),
          )}
          <button
            disabled={pagination.page >= pagination.pageCount}
            onClick={() => onPageChange(pagination.page + 1)}
            type="button"
          >
            下一页
          </button>
        </div>
      </div>
    </section>
  );
}

function CapabilityTile({ capability, now, onSelect, selected }) {
  const status = statusMeta[capability.status];
  const StatusIcon = status.icon;
  const freshness = getFreshnessState(capability, now);
  const freshnessTone = {
    ...freshnessMeta[freshness],
    tone: status.tone === "success" ? freshnessMeta[freshness].tone : status.tone,
  };
  const display = getCapabilityTileDisplay(capability, now);

  return (
    <button
      className={`capability-tile tile-${status.tone} ${selected ? "is-selected" : ""}`}
      onClick={() => onSelect(capability.id)}
      type="button"
    >
      <div className="tile-head">
        <span className={`state-badge ${status.tone}`}>
          <StatusIcon size={15} weight="fill" />
          {status.label}
        </span>
        <span className="method-pill">{display.method}</span>
      </div>
      <div className="tile-title">{display.name}</div>
      <div className="tile-facts">
        {display.metrics.map((metric) => {
          const MetricIcon = tileMetricIcons[metric.id];

          return (
            <span
              aria-label={metric.id}
              className={`tile-metric metric-${metric.id}`}
              key={metric.id}
              title={metric.value}
            >
              <MetricIcon size={19} weight="duotone" />
              <strong>{metric.value}</strong>
            </span>
          );
        })}
      </div>
      <div className={`freshness-bar freshness-${freshnessTone.tone}`}>
        <span>{freshnessTone.label}</span>
      </div>
    </button>
  );
}

function EventPanel({ eventFilter, events, now, onEventFilterChange, selectedCapability }) {
  return (
    <aside className="event-panel">
      <div className="event-toolbar">
        <h2>事件流</h2>
        <select
          onChange={(event) => onEventFilterChange(event.target.value)}
          value={eventFilter}
        >
          <option value="all">全部事件</option>
          <option value="abnormal">异常事件</option>
          <option value="recover">恢复事件</option>
        </select>
      </div>

      <div className="selected-card">
        <span>当前聚焦</span>
        <strong>{selectedCapability?.name}</strong>
        <small>{selectedCapability?.endpoint}</small>
      </div>

      <div className="event-list">
        {events.map((event) => {
          const meta = statusMeta[event.status] ?? statusMeta.online;
          return (
            <article className="event-row" key={event.id}>
              <time>{formatClock(new Date(event.occurredAt))}</time>
              <div className={`event-marker marker-${meta.tone}`} />
              <div>
                <div className={`event-type ${meta.tone}`}>{event.type}</div>
                <strong>{event.capabilityName}</strong>
                <span>{event.endpoint}</span>
                <small>
                  {event.message} · {formatRelativeSeconds(event.occurredAt, now)}
                </small>
              </div>
            </article>
          );
        })}
      </div>
    </aside>
  );
}

function SchedulerTimeline({ capabilities, now, schedulerWindow }) {
  return (
    <section className="timeline-panel">
      <div className="timeline-header">
        <div className="section-title">
          <CalendarDots size={20} weight="duotone" />
          <h2>调度时间线</h2>
          <span>后端任务执行节奏</span>
        </div>
        <div className="legend">
          <span><i className="legend-success" />成功</span>
          <span><i className="legend-warning" />延迟</span>
          <span><i className="legend-danger" />失败</span>
          <span><i className="legend-stale" />偏旧/过期</span>
        </div>
        <div className="timeline-range">
          <span>时间窗口</span>
          <strong>{timelineMinutes} 分钟</strong>
          <em>现在</em>
        </div>
      </div>

      <div className="timeline-body">
        <div className="timeline-scale" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((mark) => (
            <span key={mark} style={{ left: `${mark * 20}%` }}>
              {formatClock(
                new Date(
                  schedulerWindow.start.getTime() + mark * 60 * 1000,
                ),
              )}
            </span>
          ))}
        </div>

        {capabilities.map((capability) => (
          <TimelineRow
            capability={capability}
            key={capability.id}
            now={now}
            schedulerWindow={schedulerWindow}
          />
        ))}
      </div>
    </section>
  );
}

function TimelineRow({ capability, now, schedulerWindow }) {
  const ticks = buildTimelineTicks(capability, schedulerWindow);
  const freshness = getFreshnessState(capability, now);
  const freshnessTone = freshnessMeta[freshness];

  return (
    <div className="timeline-row">
      <div className="timeline-label">
        <span>{capability.name}</span>
        <small>({formatCadence(capability.checkIntervalSec)})</small>
      </div>
      <div className={`timeline-track track-${freshnessTone.tone}`}>
        {ticks.map((tick) => (
          <span
            className={`timeline-dot status-${tick.status}`}
            key={`${capability.id}-${tick.time.toISOString()}`}
            style={{ left: `${tick.offsetPercent}%` }}
            title={`${capability.name} ${formatClock(tick.time)}`}
          />
        ))}
        <span className="now-line" aria-hidden="true" />
      </div>
    </div>
  );
}
