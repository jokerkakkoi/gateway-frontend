import {
  ArrowCounterClockwise,
  ArrowsClockwise,
  Database,
  Funnel,
  MagnifyingGlass,
  SquaresFour,
  X,
} from "@phosphor-icons/react";
import type { Capability, PaginatedCapabilities } from "../../../../types";
import { CapabilityTile } from "../CapabilityTile/CapabilityTile";

interface CapabilityWallProps {
  capabilities: Capability[];
  categories: string[];
  categoryFilter: string;
  now: Date;
  onCategoryChange: (category: string) => void;
  onPageChange: (page: number) => void;
  onRefresh: () => void;
  onResetFilters: () => void;
  onSearch: (search: string) => void;
  onSelect: (id: string) => void;
  onStatusChange: (status: string) => void;
  search: string;
  selectedCapabilityId: string | undefined;
  statusFilter: string;
  pagination: PaginatedCapabilities;
}

export function CapabilityWall({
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
}: CapabilityWallProps) {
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
