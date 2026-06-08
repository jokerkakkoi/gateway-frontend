import { readFileSync } from "node:fs";
import React from "react";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { JSDOM } from "jsdom";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "./App.jsx";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const cleanupTasks = [];

function getCssRule(styles, selector) {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = styles.match(new RegExp(`${escapedSelector}\\s*\\{([\\s\\S]*?)\\}`));

  return match?.[1] ?? "";
}

function renderDashboard({ width = 1440 } = {}) {
  const dom = new JSDOM("<!doctype html><html><body><div id=\"root\"></div></body></html>", {
    url: "http://localhost/",
  });
  const container = dom.window.document.getElementById("root");

  Object.defineProperty(dom.window, "innerWidth", {
    configurable: true,
    value: width,
    writable: true,
  });

  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.HTMLElement = dom.window.HTMLElement;
  globalThis.Node = dom.window.Node;
  globalThis.Event = dom.window.Event;
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: dom.window.navigator,
  });

  const root = createRoot(container);

  act(() => {
    root.render(<App />);
  });

  cleanupTasks.push(() => {
    act(() => {
      root.unmount();
    });
    dom.window.close();
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.HTMLElement;
    delete globalThis.Node;
    delete globalThis.Event;
    delete globalThis.navigator;
  });

  return { dom, container };
}

afterEach(() => {
  while (cleanupTasks.length > 0) {
    cleanupTasks.pop()();
  }
});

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

  it("keeps sidebar grouping chrome aligned with the dashboard style", () => {
    const styles = readFileSync(new URL("./styles.css", import.meta.url), "utf8");

    expect(styles).toMatch(/\.category-section\s*\{[\s\S]*scrollbar-width:\s*thin;/);
    expect(styles).toMatch(/\.category-section\s*\{[\s\S]*scrollbar-gutter:\s*stable;/);
    expect(styles).toMatch(/\.category-section::-webkit-scrollbar\s*\{[^}]*width:\s*8px;/);
    expect(styles).toMatch(/\.category-section::-webkit-scrollbar-button\s*\{[^}]*display:\s*none;/);
    expect(styles).toMatch(
      /\.category-section::-webkit-scrollbar-thumb\s*\{[\s\S]*background:\s*linear-gradient/,
    );
    expect(styles).toMatch(/\.nav-row strong\s*\{[\s\S]*border:\s*1px solid rgba\(116,\s*180,\s*198,\s*0\.22\);/);
    expect(styles).toMatch(/\.nav-row strong\s*\{[\s\S]*border-radius:\s*4px;/);
    expect(styles).toMatch(/\.nav-row strong\s*\{[\s\S]*background:\s*rgba\(50,\s*111,\s*139,\s*0\.32\);/);
  });

  it("shows the total capability count in a compact wall title pill", () => {
    const { container } = renderDashboard();
    const countPill = container.querySelector(".wall-panel .section-title .count-pill");

    expect(countPill).not.toBeNull();
    expect(countPill.textContent).toBe("24");
  });

  it("keeps sidebar count pills right aligned with uniform two-digit sizing", () => {
    const { container } = renderDashboard();
    const styles = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
    const firstStatusRow = container.querySelector(".status-list .nav-row");

    expect(firstStatusRow.querySelector(".nav-label").textContent).toContain("全部能力");
    expect(firstStatusRow.querySelector(".count-pill").textContent).toBe("24");
    expect(styles).toMatch(
      /\.nav-row\s*\{[\s\S]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s*28px;/,
    );
    expect(styles).toMatch(/\.count-pill\s*\{[\s\S]*(?:inline-size|width):\s*28px;/);
    expect(styles).toMatch(/\.count-pill\s*\{[\s\S]*justify-self:\s*end;/);
  });

  it("removes yesterday comparison copy from the global online rate metric", () => {
    const html = renderToString(<App />);

    expect(html).not.toContain("较昨日");
  });

  it("uses refresh-select chrome for the capability wall filters", () => {
    const styles = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
    const compactSelectRule = getCssRule(styles, ".compact-select");
    const compactSelectInputRule = getCssRule(styles, ".compact-select select");

    expect(compactSelectRule).toContain("border: 0;");
    expect(compactSelectInputRule).toContain(
      "border: 1px solid rgba(116, 180, 198, 0.24);",
    );
    expect(compactSelectInputRule).toContain("background: rgba(4, 18, 25, 0.72);");
  });

  it("centers the wall pager in the gap below the status wall", () => {
    const styles = readFileSync(new URL("./styles.css", import.meta.url), "utf8");

    expect(styles).toMatch(
      /\.wall-panel\s*\{[\s\S]*grid-template-rows:\s*32px minmax\(0,\s*1fr\) 34px;/,
    );
    expect(styles).toMatch(/\.wall-footer\s*\{[\s\S]*padding-top:\s*4px;/);
  });

  it("lets the wrapped wall toolbar grow on responsive viewports", () => {
    const styles = readFileSync(new URL("./styles.css", import.meta.url), "utf8");

    expect(styles).toMatch(
      /@media \(max-width:\s*1180px\)\s*\{[\s\S]*\.wall-panel\s*\{[\s\S]*grid-template-rows:\s*auto minmax\(0,\s*1fr\) 34px;/,
    );
  });

  it("nudges the live indicator icon into the visual center of the pill", () => {
    const styles = readFileSync(new URL("./styles.css", import.meta.url), "utf8");

    expect(styles).toMatch(/\.live-pill svg\s*\{[\s\S]*transform:\s*translateY\(-1px\);/);
  });

  it("updates the capability wall page size after a viewport resize", () => {
    const { dom, container } = renderDashboard({ width: 1440 });

    expect(container.querySelectorAll(".capability-tile")).toHaveLength(16);

    dom.window.innerWidth = 720;
    act(() => {
      dom.window.dispatchEvent(new dom.window.Event("resize"));
    });

    expect(container.querySelectorAll(".capability-tile")).toHaveLength(4);
  });

  it("keeps abnormal capability tile color aligned with status after a manual refresh", () => {
    const { dom, container } = renderDashboard();
    const refreshButton = container.querySelector(".icon-button");
    const tiles = container.querySelectorAll(".capability-tile");

    act(() => {
      refreshButton.dispatchEvent(new dom.window.Event("click", { bubbles: true }));
    });

    expect(tiles[3].querySelector(".state-badge").classList.contains("warning")).toBe(true);
    expect(tiles[3].querySelector(".freshness-bar").classList.contains("freshness-warning")).toBe(
      true,
    );
    expect(tiles[10].querySelector(".state-badge").classList.contains("danger")).toBe(true);
    expect(tiles[10].querySelector(".freshness-bar").classList.contains("freshness-danger")).toBe(
      true,
    );
  });

  it("toggles automatic refresh from the sidebar switch", () => {
    const { dom, container } = renderDashboard();
    const refreshToggle = container.querySelector(".refresh-toggle");
    const livePill = container.querySelector(".live-pill");

    expect(refreshToggle).not.toBeNull();
    expect(refreshToggle.getAttribute("aria-checked")).toBe("true");
    expect(livePill.textContent).toContain("LIVE");

    act(() => {
      refreshToggle.dispatchEvent(new dom.window.Event("click", { bubbles: true }));
    });

    expect(refreshToggle.getAttribute("aria-checked")).toBe("false");
    expect(livePill.textContent).toContain("PAUSED");

    act(() => {
      refreshToggle.dispatchEvent(new dom.window.Event("click", { bubbles: true }));
    });

    expect(refreshToggle.getAttribute("aria-checked")).toBe("true");
    expect(livePill.textContent).toContain("LIVE");
  });

  it("filters the event stream to abnormal events", () => {
    const { dom, container } = renderDashboard();
    const eventFilter = container.querySelector(".event-toolbar select");

    expect(container.querySelectorAll(".event-row")).toHaveLength(10);

    eventFilter.value = "abnormal";
    act(() => {
      eventFilter.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    });

    expect(container.querySelectorAll(".event-row")).toHaveLength(5);
    expect(
      [...container.querySelectorAll(".event-type")].map((node) => node.textContent),
    ).toEqual(["延迟", "离线", "延迟", "延迟", "离线"]);
  });

  it("filters the event stream to recovery events", () => {
    const { dom, container } = renderDashboard();
    const eventFilter = container.querySelector(".event-toolbar select");

    eventFilter.value = "recover";
    act(() => {
      eventFilter.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    });

    expect(container.querySelectorAll(".event-row")).toHaveLength(5);
    expect(
      [...container.querySelectorAll(".event-type")].map((node) => node.textContent),
    ).toEqual(["恢复", "恢复", "恢复", "恢复", "恢复"]);
  });

  it("declares Chinese as the document language", () => {
    const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

    expect(html).toMatch(/<html lang="zh-CN">/);
  });
});
