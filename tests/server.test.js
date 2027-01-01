import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";
import mongoose from "mongoose";
import { app } from "../server.js";

let server;
let baseUrl;

before(async () => {
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.close();
  await once(server, "close");
  await mongoose.disconnect();
});

test("invalid JSON receives a structured JSON error", async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{",
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { message: "Request body must contain valid JSON." });
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
});

test("the API health endpoint responds without a database connection", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
});

test("the hospital catalogue is available from the Kerala centre source", async () => {
  const response = await fetch(`${baseUrl}/api/hospitals`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.ok(body.hospitals.length > 0);
  assert.ok(body.hospitals.some((hospital) => hospital.name === "Aster Medcity"));
});

test("private donor and blood request routes require authentication", async () => {
  const profileResponse = await fetch(`${baseUrl}/api/donors/me`);
  assert.equal(profileResponse.status, 401);
  assert.deepEqual(await profileResponse.json(), { message: "Please log in to continue." });

  const requestResponse = await fetch(`${baseUrl}/api/blood-requests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(requestResponse.status, 401);
  await requestResponse.json();
});

test("registration validates Indian mobile numbers, rejects honeypots, and rate limits attempts", async () => {
  const invalidPhoneResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Test Donor",
      email: "donor@example.com",
      password: "example-password",
      confirmPassword: "example-password",
      contactNumber: "12345",
      bloodGroup: "O+",
      district: "Kollam",
      city: "Kollam",
    }),
  });
  assert.equal(invalidPhoneResponse.status, 400);
  assert.match((await invalidPhoneResponse.json()).message, /valid Indian mobile number/);

  const honeypotResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ website: "filled by bot" }),
  });
  assert.equal(honeypotResponse.status, 400);
  assert.deepEqual(await honeypotResponse.json(), { message: "Submission rejected." });

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    assert.equal(response.status, 400);
    await response.json();
  }

  const limitedResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(limitedResponse.status, 429);
  assert.match((await limitedResponse.json()).message, /Too many registration attempts/);
});
