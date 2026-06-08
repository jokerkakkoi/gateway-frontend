# Prototype Instructions

Run the local server yourself and open the preview in the in-app browser. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Pulsehub monitors independent atomic capabilities. Do not represent capabilities as connected topology nodes or dependencies. Frontend state reflects backend-produced scheduled health-check results, including uneven check cadences, freshness, latency, and status messages.

Atomic capability cards should stay airy and visual. Prefer horizontal icon-plus-value metrics over dense explanatory text; avoid labels like 最近, 延迟, and 周期 inside the card body.
The desktop status wall shows four rows of four cards per page so metric blocks have enough breathing room. Responsive views keep the four-row rule by reducing cards per page with the column count.
Keep the metric block inside atomic capability cards visually balanced between the API name and the bottom card edge.
Metric block backgrounds inside atomic capability cards must leave a visible gap below the capability name; do not let the icon/value boxes touch or cover the name row.
Sidebar and status wall count badges use the same compact two-digit pill styling. Keep these counts right-aligned and do not let rows without status dots place counts in the middle column.
The capability wall title count represents the filtered total, not only the number of cards on the current page.
Toolbar selects for status and group filters should use the same select chrome as the refresh interval control, with icons beside the select rather than a second framed wrapper.
Search focus styling belongs on `.search-field:focus-within`; keep the inner input chrome transparent and preserve inline clear/reset icon controls for filter cleanup.
Do not show yesterday-comparison copy under the global online-rate metric unless a real backend comparison source exists.
