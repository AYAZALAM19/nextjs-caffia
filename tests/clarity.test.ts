import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Clarity, { clarityScript } from "@/components/analytics/Clarity";

beforeEach(() => {
  vi.stubEnv("NODE_ENV", "production");
});

afterEach(() => {
  vi.unstubAllEnvs();
  delete process.env.NEXT_PUBLIC_CLARITY_ID;
});

describe("Microsoft Clarity", () => {
  it("loads nothing until a project id is configured", () => {
    expect(Clarity()).toBeNull();
  });

  it("loads the Clarity tag for the configured project", () => {
    process.env.NEXT_PUBLIC_CLARITY_ID = "abc123xyz9";
    const element = Clarity();
    expect(element).not.toBeNull();
    expect(element!.props.strategy).toBe("afterInteractive");
    expect(element!.props.children).toContain('"abc123xyz9"');
    expect(element!.props.children).toContain("https://www.clarity.ms/tag/");
  });

  it("uses a script id that is not the window.clarity global", () => {
    // An element id becomes a window global; id="clarity" makes window.clarity an element, so the
    // snippet's c[a]=c[a]||function(){} never creates the queue function and no data is sent.
    process.env.NEXT_PUBLIC_CLARITY_ID = "abc123xyz9";
    const element = Clarity();
    expect(element!.props.id).toBe("ms-clarity-init");
    expect(element!.props.id).not.toBe("clarity");
  });

  it("does not record local development or preview deployments", () => {
    process.env.NEXT_PUBLIC_CLARITY_ID = "abc123xyz9";
    vi.stubEnv("NODE_ENV", "development");
    expect(Clarity()).toBeNull();
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(Clarity()).toBeNull();
    vi.stubEnv("VERCEL_ENV", "production");
    expect(Clarity()).not.toBeNull();
  });

  it("ignores anything that is not a plain project id, so a bad value cannot inject code", () => {
    expect(clarityScript('abc"); alert(1); ("')).toBeNull();
    expect(clarityScript("")).toBeNull();
    expect(clarityScript(undefined)).toBeNull();
  });
});

describe("Clarity only records the real shop", () => {
  it("the snippet itself refuses to run on other hosts and on our own team's browsers", () => {
    const script = clarityScript("abc123xyz9")!;
    expect(script).toContain("caffia.in");
    expect(script).toContain("caffia_internal");
    const run = (host: string, internal: string | null) => {
      const calls: string[] = [];
      const doc = { createElement: () => ({}), getElementsByTagName: () => [{ parentNode: { insertBefore: (el: any) => calls.push(el.src) } }] };
      new Function("location", "localStorage", "document", "window", script.replace("(window, document,", "({}, document,"))(
        { hostname: host }, { getItem: () => internal }, doc
      );
      return calls;
    };
    expect(run("caffia.in", null)).toHaveLength(1);
    expect(run("www.caffia.in", null)).toHaveLength(1);
    expect(run("localhost", null)).toHaveLength(0);
    expect(run("admin.caffia.in", null)).toHaveLength(0);
    expect(run("caffia.in", "1")).toHaveLength(0);
  });
});
