import { afterEach, describe, expect, it } from "vitest";
import Clarity, { clarityScript } from "@/components/analytics/Clarity";

afterEach(() => {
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

  it("ignores anything that is not a plain project id, so a bad value cannot inject code", () => {
    expect(clarityScript('abc"); alert(1); ("')).toBeNull();
    expect(clarityScript("")).toBeNull();
    expect(clarityScript(undefined)).toBeNull();
  });
});
