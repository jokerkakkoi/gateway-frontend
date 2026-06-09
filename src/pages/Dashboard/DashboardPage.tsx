import { useEffect, useMemo, useState } from "react";
import type { Capability } from "../../types";
import {
  applyCapabilityFilters,
  buildStatusSummary,
  getCapabilityCategories,
  getCategoryCounts,
  getSchedulerWindow,
  paginateCapabilities,
} from "../../utils/dashboardModel";
import { useResponsiveWallPageSize } from "../../hooks/useResponsiveWallPageSize";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { fetchDashboardSnapshot, refreshDashboardSnapshot } from "../../services/pulsehubApi";
import { Header } from "./components/Header/Header";
import { Sidebar } from "./components/Sidebar/Sidebar";
import { CapabilityWall } from "./components/CapabilityWall/CapabilityWall";
import { EventPanel } from "./components/EventPanel/EventPanel";
import { SchedulerTimeline } from "./components/SchedulerTimeline/SchedulerTimeline";
import { timelineMinutes } from "./dashboardMeta";

export function DashboardPage() {
  const [now, setNow] = useState(() => new Date());
  const [snapshot, setSnapshot] = useState(() => fetchDashboardSnapshot({ now: new Date() }));
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [eventFilter, setEventFilter] = useState("all");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(5);
  const [selectedCapabilityId, setSelectedCapabilityId] = useState("pay-callback");
  const [wallPage, setWallPage] = useState(1);
  const wallPageSize = useResponsiveWallPageSize();

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!autoRefresh) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setSnapshot((current) => refreshDashboardSnapshot(current, { now: new Date() }));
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
  const selectedCapability: Capability | undefined =
    snapshot.capabilities.find((capability) => capability.id === selectedCapabilityId) ??
    snapshot.capabilities[0];

  function handleToggleAutoRefresh() {
    setAutoRefresh((value) => !value);
  }

  function handleRefresh() {
    setSnapshot((current) => refreshDashboardSnapshot(current, { now: new Date() }));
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
    <DashboardLayout>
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
    </DashboardLayout>
  );
}
