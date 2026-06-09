import type { Capability } from "../../../../types";
import {
  getCapabilityTileDisplay,
  getFreshnessState,
} from "../../../../utils/dashboardModel";
import { freshnessMeta, statusMeta, tileMetricIcons } from "../../dashboardMeta";

interface CapabilityTileProps {
  capability: Capability;
  now: Date;
  onSelect: (id: string) => void;
  selected: boolean;
}

export function CapabilityTile({ capability, now, onSelect, selected }: CapabilityTileProps) {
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
