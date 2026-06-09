import { CalendarDots } from "@phosphor-icons/react";
import type { Capability, SchedulerWindow } from "../../../../types";
import { formatClock } from "../../../../utils/dashboardModel";
import { timelineMinutes } from "../../dashboardMeta";
import { TimelineRow } from "../TimelineRow/TimelineRow";

interface SchedulerTimelineProps {
  capabilities: Capability[];
  now: Date;
  schedulerWindow: SchedulerWindow;
}

export function SchedulerTimeline({ capabilities, now, schedulerWindow }: SchedulerTimelineProps) {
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
