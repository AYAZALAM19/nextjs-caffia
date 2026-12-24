import { describe, expect, it } from "vitest";
import { checkDevApiUrl } from "../scripts/dev-api-guard.mjs";

describe("dev mode only talks to a local backend", () => {
  it("accepts localhost and 127.0.0.1 in dev", () => {
    expect(() => checkDevApiUrl("http://localhost:4000/api/v1", true)).not.toThrow();
    expect(() => checkDevApiUrl("http://127.0.0.1:4000/api/v1", true)).not.toThrow();
  });
  it("stops with a clear message when dev points at a real server", () => {
    expect(() => checkDevApiUrl("https://backend.example.com/api/v1", true)).toThrow(/local backend/i);
  });
  it("the message never repeats the address", () => {
    try {
      checkDevApiUrl("https://backend.example.com/api/v1", true);
    } catch (e: any) {
      expect(e.message).not.toContain("example.com");
    }
  });
  it("stops when it is not set at all in dev", () => {
    expect(() => checkDevApiUrl(undefined, true)).toThrow(/not set/i);
  });
  it("does not get in the way of builds and the live site", () => {
    expect(() => checkDevApiUrl("https://backend.example.com/api/v1", false)).not.toThrow();
  });
  it("a host that merely starts with localhost is not local", () => {
    expect(() => checkDevApiUrl("http://localhost.evil.com/api/v1", true)).toThrow();
  });
});
