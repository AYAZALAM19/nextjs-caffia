import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const post = (body: unknown) =>
  new Request("http://localhost/api/register", { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" } });

describe("registration", () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    process.env.NEXT_PUBLIC_API_URL = "https://api.example.test/api/v1";
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  it("goes through our own server, so it does not depend on the backend's CORS settings", () => {
    const form = readFileSync(new URL("../src/components/auth/RegisterForm.tsx", import.meta.url), "utf8");
    expect(form).toContain('"/api/register"');
    expect(form).not.toContain("NEXT_PUBLIC_API_URL");
  });

  it("forwards the details to the backend, with the phone number under the name it expects", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ id: 5 }), { status: 201 }));
    const { POST } = await import("@/app/api/register/route");

    const res = await POST(post({ name: "Asha", email: "a@b.co", number: "9876543210", password: "secret1" }));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.example.test/api/v1/users");
    expect(JSON.parse(init.body)).toEqual({ name: "Asha", email: "a@b.co", phone: "9876543210", password: "secret1" });
    expect(res.status).toBe(201);
  });

  it("passes the backend's error (e.g. email already registered) back to the form", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: "Email already registered" }), { status: 409 }));
    const { POST } = await import("@/app/api/register/route");

    const res = await POST(post({ name: "A", email: "a@b.co", number: "9876543210", password: "secret1" }));

    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ message: "Email already registered" });
  });

  it("answers with a clear message when the backend cannot be reached", async () => {
    fetchMock.mockRejectedValue(new Error("network down"));
    const { POST } = await import("@/app/api/register/route");

    const res = await POST(post({ name: "A", email: "a@b.co", number: "9876543210", password: "secret1" }));

    expect(res.status).toBe(502);
    expect((await res.json()).message).toMatch(/try again/i);
  });
});
