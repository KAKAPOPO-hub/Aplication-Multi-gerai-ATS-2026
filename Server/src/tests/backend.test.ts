import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { once } from "node:events";
import jwt from "jsonwebtoken";
import app from "../app";
import { getJwtSecret } from "../config/env";
import { getControllerErrorResponse } from "../utils/http-error";

const testSecret = "test-only-jwt-secret-012345678901";
const originalJwtSecret = process.env.JWT_SECRET;
let server: ReturnType<typeof app.listen>;
let baseUrl: string;

before(async () => {
  process.env.JWT_SECRET = testSecret;
  server = app.listen(0);
  await once(server, "listening");
  const address = server.address();

  assert.ok(address && typeof address !== "string");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });

  if (originalJwtSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = originalJwtSecret;
  }
});

function createToken(
  payload: Record<string, unknown> = {
    id: 1,
    username: "owner",
    email: "owner@example.com",
    role: "owner",
  },
  expiresIn?: number,
) {
  return jwt.sign(payload, testSecret, {
    algorithm: "HS256",
    ...(expiresIn === undefined ? {} : { expiresIn }),
  });
}

async function request(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    token?: string;
  } = {},
) {
  const headers: Record<string, string> = {};

  if (options.body !== undefined) {
    headers["content-type"] = "application/json";
  }
  if (options.token) {
    headers.authorization = `Bearer ${options.token}`;
  }

  return fetch(`${baseUrl}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
}

test("JWT secret is required and sufficiently strong", () => {
  const previous = process.env.JWT_SECRET;
  delete process.env.JWT_SECRET;

  assert.throws(
    () => getJwtSecret(),
    /JWT_SECRET must contain at least 32 UTF-8 bytes/,
  );

  process.env.JWT_SECRET = "too-short";
  assert.throws(
    () => getJwtSecret(),
    /JWT_SECRET must contain at least 32 UTF-8 bytes/,
  );

  if (previous !== undefined) {
    process.env.JWT_SECRET = previous;
  }
});

test("invalid registration and login bodies return 400", async () => {
  const registerResponse = await request("/api/auth/register", {
    method: "POST",
    body: { username: "", email: "invalid", password: "short" },
  });
  const loginResponse = await request("/api/auth/login", {
    method: "POST",
    body: { email: "invalid", password: "short" },
  });

  assert.equal(registerResponse.status, 400);
  assert.equal(loginResponse.status, 400);
});

test("malformed JSON and unknown routes use consistent error responses", async () => {
  const malformedJsonResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{",
  });
  const unknownRouteResponse = await request("/api/not-a-route");

  assert.equal(malformedJsonResponse.status, 400);
  assert.equal(unknownRouteResponse.status, 404);
  assert.deepEqual(await malformedJsonResponse.json(), {
    success: false,
    message: "Invalid JSON request body",
  });
  assert.deepEqual(await unknownRouteResponse.json(), {
    success: false,
    message: "Route not found",
  });
});

test("property and room IDs are validated before database access", async () => {
  const propertyResponse = await request("/api/properties/not-a-number");
  const roomResponse = await request("/api/rooms/0");

  assert.equal(propertyResponse.status, 400);
  assert.equal(roomResponse.status, 400);
});

test("owner endpoints require authentication and the owner role", async () => {
  const unauthenticatedResponse = await request("/api/properties", {
    method: "POST",
    body: {},
  });
  const userResponse = await request("/api/properties", {
    method: "POST",
    token: createToken({
      id: 2,
      username: "user",
      email: "user@example.com",
      role: "user",
    }),
    body: {},
  });

  assert.equal(unauthenticatedResponse.status, 401);
  assert.equal(userResponse.status, 403);
});

test("invalid, expired, and malformed-claims tokens are rejected", async () => {
  const invalidResponse = await request("/api/properties", {
    method: "POST",
    token: "not-a-jwt",
    body: {},
  });
  const expiredResponse = await request("/api/properties", {
    method: "POST",
    token: createToken({}, -1),
    body: {},
  });
  const malformedClaimsResponse = await request("/api/properties", {
    method: "POST",
    token: createToken({ id: "1", role: "admin" }),
    body: {},
  });

  assert.equal(invalidResponse.status, 401);
  assert.equal(expiredResponse.status, 401);
  assert.equal(malformedClaimsResponse.status, 401);
});

test("owner property and room bodies reject invalid fields", async () => {
  const ownerToken = createToken();
  const propertyResponse = await request("/api/properties", {
    method: "POST",
    token: ownerToken,
    body: { name: "", address: "", city: "", priceFrom: -1 },
  });
  const roomResponse = await request("/api/rooms", {
    method: "POST",
    token: ownerToken,
    body: { propertyId: 1, roomNumber: "A1", price: 0 },
  });
  const invalidPropertyStatusResponse = await request("/api/properties/1", {
    method: "PATCH",
    token: ownerToken,
    body: { status: "published" },
  });
  const invalidRoomStatusResponse = await request("/api/rooms/1", {
    method: "PATCH",
    token: ownerToken,
    body: { status: "reserved" },
  });

  assert.equal(propertyResponse.status, 400);
  assert.equal(roomResponse.status, 400);
  assert.equal(invalidPropertyStatusResponse.status, 400);
  assert.equal(invalidRoomStatusResponse.status, 400);
});

test("database constraint errors map to conflict without exposing internals", () => {
  const foreignKeyResponse = getControllerErrorResponse({
    code: "23503",
    detail: "private database detail",
  });
  const internalResponse = getControllerErrorResponse({
    message: "private database detail",
  });

  assert.equal(foreignKeyResponse.status, 409);
  assert.equal(internalResponse.status, 500);
  assert.equal(internalResponse.body.message, "Internal server error");
  assert.equal(JSON.stringify(internalResponse).includes("private"), false);
});
