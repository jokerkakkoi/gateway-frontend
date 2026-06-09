import type { Capability, SchedulerWindow } from "../../../../types";
import {
  buildTimelineTicks,
  formatCadence,
  formatClock,
  getFreshnessState,
} from "../../../../utils/dashboardModel";
import { freshnessMeta } from "../../dashboardMeta";

interface TimelineRowProps {
  capability: Capability;
  now: Date;
  schedulerWindow: SchedulerWindow;
}

export function TimelineRow({ capability, now, schedulerWindow }: TimelineRowProps) {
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
