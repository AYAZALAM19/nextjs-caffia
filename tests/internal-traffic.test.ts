import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { internalTrafficScript } from "@/components/analytics/InternalTraffic";

// Runs the inline script the way the browser does, with a fake page URL and storage
function visit(search: string, store = new Map<string, string>(), blocked = false) {
  const window: any = {};
  const localStorage = {
    getItem: (k: string) => {
      if (blocked) throw new Error("blocked");
      return store.get(k) ?? null;
    },
    setItem: (k: string, v: string) => {
      if (blocked) throw new Error("blocked");
      store.set(k, v);
    },
    removeItem: (k: string) => void store.delete(k),
  };
  new Function("window", "location", "localStorage", internalTrafficScript)(window, { search }, localStorage);
  const calls = (window.dataLayer ?? []).map((args: IArguments) => Array.from(args));
  return { window, calls, store };
}

const MARK = ["set", { traffic_type: "internal" }];

describe("internal traffic flag", () => {
  it("?internal=1 saves the flag and marks GA4 events as internal", () => {
    const { calls, store } = visit("?internal=1");
    expect(store.get("caffia_internal")).toBe("1");
    expect(calls).toEqual([MARK]);
  });

  it("stays marked on later visits without the parameter", () => {
    const { store } = visit("?internal=1");
    expect(visit("", store).calls).toEqual([MARK]);
  });

  it("?internal=0 removes the flag", () => {
    const { store } = visit("?internal=1");
    expect(visit("?utm_source=x&internal=0", store).calls).toEqual([]);
    expect(store.has("caffia_internal")).toBe(false);
  });

  it("leaves ordinary visitors alone", () => {
    const { calls, store } = visit("?internal=yes");
    expect(calls).toEqual([]);
    expect(store.size).toBe(0);
  });

  it("still marks the page when storage is blocked", () => {
    expect(visit("?internal=1", new Map(), true).calls).toEqual([MARK]);
  });

  it("does not define window.gtag, so ecommerce events still wait for the GA config", () => {
    expect(visit("?internal=1").window.gtag).toBeUndefined();
  });

  it("is in the layout before the GA tag", () => {
    const layout = readFileSync(new URL("../src/app/layout.tsx", import.meta.url), "utf8");
    expect(layout.indexOf("<InternalTraffic />")).toBeGreaterThan(-1);
    expect(layout.indexOf("<InternalTraffic />")).toBeLessThan(layout.indexOf("<GoogleAnalytics "));
    expect(layout.match(/<GoogleAnalytics /g)).toHaveLength(1);
  });
});
