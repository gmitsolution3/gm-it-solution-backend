import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import http from "node:http";
import app from "../../app";

let server: http.Server;
let baseUrl: string;

describe("backend-express API & validation", () => {
  before(async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const address = server.address();
        if (address && typeof address === "object") {
          baseUrl = `http://127.0.0.1:${address.port}/api/v1`;
        }
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it("GET /api/v1/ returns health message", async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const text = await res.text();
    assert.equal(text, "Hello world! Server is running...");
  });

  it("GET /api/v1/health returns health message", async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const text = await res.text();
    assert.equal(text, "Hello world! Server is running...");
  });

  it("POST /api/v1/blogs rejects invalid payload with 400 Zod validation error", async () => {
    const res = await fetch(`${baseUrl}/blogs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "" }),
    });
    assert.equal(res.status, 400);
    const body = (await res.json()) as any;
    assert.equal(body.success, false);
    assert.equal(body.message, "Validation Error");
    assert.ok(Array.isArray(body.errorSources) && body.errorSources.length > 0);
  });

  it("POST /api/v1/sliders rejects unknown fields (strict validation)", async () => {
    const res = await fetch(`${baseUrl}/sliders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Hero",
        highlight: "Fast",
        description: "Desc",
        ctaPrimary: "Start",
        ctaSecondary: "Learn",
        image: "https://example.com/img.png",
        extraUnknownField: "nope",
      }),
    });
    assert.equal(res.status, 400);
    const body = (await res.json()) as any;
    assert.equal(body.success, false);
    assert.equal(body.message, "Validation Error");
  });

  it("POST /api/v1/case-studies rejects invalid Mongo ObjectId for portfolioId", async () => {
    const res = await fetch(`${baseUrl}/case-studies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        portfolioId: "not-an-object-id",
        overview: "O",
        challenge: "C",
        solution: "S",
        features: ["F1"],
        technologies: ["Node"],
        results: "R",
      }),
    });
    assert.equal(res.status, 400);
    const body = (await res.json()) as any;
    assert.equal(body.success, false);
    assert.equal(body.message, "Validation Error");
  });

  it("GET /api/v1/analytics rejects invalid tab query param", async () => {
    const res = await fetch(`${baseUrl}/analytics?tab=invalid-tab`);
    assert.equal(res.status, 400);
    const body = (await res.json()) as any;
    assert.equal(body.success, false);
    assert.equal(body.message, "Validation Error");
  });

  it("POST /api/v1/upload returns 400 when no file is provided", async () => {
    const res = await fetch(`${baseUrl}/upload`, {
      method: "POST",
    });
    assert.equal(res.status, 400);
    const body = (await res.json()) as any;
    assert.equal(body.success, false);
    assert.equal(body.message, "File is required");
  });
});
