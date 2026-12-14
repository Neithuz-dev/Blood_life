import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { apiRequest } from "../src/api.js";

const originalFetch = globalThis.fetch;
const originalStorage = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalStorage) {
    Object.defineProperty(globalThis, "sessionStorage", originalStorage);
  } else {
    delete globalThis.sessionStorage;
  }
});

function mockResponse(body, status = 200) {
  globalThis.fetch = async () => new Response(body, {
    status,
    headers: { "Content-Type": "application/json" },
  });
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    value: { getItem: () => null },
  });
}

test("apiRequest reports empty and non-JSON responses without throwing a JSON parse error", async () => {
  mockResponse("", 201);
  await assert.rejects(apiRequest("/auth/register"), /API returned an empty response/);

  mockResponse("<html>Not Found</html>", 404);
  await assert.rejects(apiRequest("/auth/register"), /unreadable response \(HTTP 404\)/);
});

test("apiRequest uses the API error message when a JSON error response is returned", async () => {
  mockResponse(JSON.stringify({ message: "Too many registration attempts." }), 429);
  await assert.rejects(apiRequest("/auth/register"), /Too many registration attempts/);
});

test("apiRequest explains when the API cannot be reached", async () => {
  globalThis.fetch = async () => { throw new TypeError("fetch failed"); };
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    value: { getItem: () => null },
  });
  await assert.rejects(apiRequest("/auth/register"), /Cannot reach the BloodLife API/);
});
