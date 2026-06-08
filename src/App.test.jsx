import { readFileSync } from "node:fs";
import React from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { App } from "./App.jsx";

describe("App", () => {
  it("renders the Pulsehub dashboard without runtime reference errors", () => {
    expect(renderToString(<App />)).toContain("Pulsehub");
  });

  it("shows four rows of four capability cards on the first page", () => {
    const html = renderToString(<App />);

    expect((html.match(/capability-tile/g) ?? []).length).toBe(16);
  });

  it("keeps capability tile metrics balanced between the API name and card edge", () => {
    const styles = readFileSync(new URL("./styles.css", import.meta.url), "utf8");

    expect(styles).toMatch(/\.dashboard-shell\s*\{[\s\S]*min-height:\s*900px;/);
    expect(styles).toMatch(
      /\.capability-tile\s*\{[\s\S]*grid-template-rows:\s*20px auto minmax\(48px,\s*1fr\);/,
    );
    expect(styles).toMatch(/\.tile-facts\s*\{[^}]*align-items:\s*center;/);
    expect(styles).toMatch(/\.tile-facts span\s*\{[^}]*height:\s*48px;/);
    expect(styles).toMatch(/\.freshness-bar\s*\{[\s\S]*position:\s*absolute;[\s\S]*bottom:\s*0;/);
    expect(styles).not.toMatch(/grid-template-rows:\s*20px 25px minmax\(52px,\s*1fr\) 6px;/);
    expect(styles).not.toMatch(/\.tile-facts span\s*\{[^}]*height:\s*100%;/);
  });
});
