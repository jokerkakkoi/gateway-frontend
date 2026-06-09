import type { Capability, DashboardEvent } from "../../../../types";
import { formatClock, formatRelativeSeconds } from "../../../../utils/dashboardModel";
import { statusMeta } from "../../dashboardMeta";

interface EventPanelProps {
  eventFilter: string;
  events: DashboardEvent[];
  now: Date;
  onEventFilterChange: (filter: string) => void;
  selectedCapability: Capability | undefined;
}

export function EventPanel({ eventFilter, events, now, onEventFilterChange, selectedCapability }: EventPanelProps) {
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
