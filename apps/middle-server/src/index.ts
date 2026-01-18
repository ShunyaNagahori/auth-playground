import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { prisma } from "../lib/prisma";
import { generateToken, generateExpiresAt } from "../lib/token";
import { verifyAccessToken, extractBearerToken } from "../lib/auth";

const app = new Hono();

// access tokenとrefresh tokenを発行する (refresh tokenが切れたときの再ログイン時や初めてのログイン時)
app.post("/auth/token", async (c) => {
  const apiKey = c.req.header("x-api-key");

  if (!apiKey) {
    return c.json({ error: "API key is required" }, 401);
  }

  const client = await prisma.apiClient.findUnique({
    where: { apiKey },
  });

  if (!client) {
    return c.json({ error: "Invalid API key" }, 401);
  }

  // 古いaccess tokenとrefresh tokenを削除する
  await prisma.accessToken.deleteMany({
    where: { apiClientId: client.id }
  });

  await prisma.refreshToken.deleteMany({
    where: { apiClientId: client.id }
  });

  const accessToken = generateToken();
  const refreshToken = generateToken();
  const expiresAt = generateExpiresAt(10);
  const refreshExpiresAt = generateExpiresAt(7 * 24 * 60); // 7 days

  await prisma.accessToken.create({
    data: { token: accessToken, expiresAt, apiClientId: client.id },
  });

  await prisma.refreshToken.create({
    data: { token: refreshToken, expiresAt: refreshExpiresAt, apiClientId: client.id },
  });

  return c.json({ accessToken, expiresAt, refreshToken, refreshExpiresAt });
});

// access tokenを更新する (access tokenが切れたときにrefresh tokenを使って新しいaccess tokenを発行する)
app.post("/auth/refresh", async (c) => {
  const refreshToken = extractBearerToken(c.req.header("authorization"));
  if (!refreshToken) {
    return c.json({ error: "Authorization missing" }, 401);
  }

  const tokenRecord = await prisma.refreshToken.findUnique({
    where: { token: refreshToken },
  });

  if (!tokenRecord) {
    return c.json({ error: "Invalid refresh token" }, 401);
  }

  // 古いaccess tokenを削除する
  await prisma.accessToken.deleteMany({
    where: { apiClientId: tokenRecord.apiClientId }
  });

  // 古いrefresh tokenを削除する
  await prisma.refreshToken.delete({
    where: { id: tokenRecord.id },
  });

  const accessToken = generateToken();
  const newRefreshToken = generateToken();
  const expiresAt = generateExpiresAt(10);
  const refreshExpiresAt = generateExpiresAt(7 * 24 * 60);

  await prisma.accessToken.create({
    data: { token: accessToken, expiresAt, apiClientId: tokenRecord.apiClientId },
  });

  await prisma.refreshToken.create({
    data: { token: newRefreshToken, expiresAt: refreshExpiresAt, apiClientId: tokenRecord.apiClientId },
  });

  return c.json({ accessToken, expiresAt, newRefreshToken, refreshExpiresAt });
});

// access tokenを使用して叩けるエンドポイントの例
app.get("/me", async (c) => {
  const token = extractBearerToken(c.req.header("authorization"));
  if (!token) {
    return c.json({ error: "Authorization header missing" }, 401);
  }

  const accessToken = await verifyAccessToken(token);
  return c.json({ clientName: accessToken.apiClient.name });
});

const port = 4000;
console.log(`Middle server running at http://localhost:${port}`);

serve({
  fetch: app.fetch,
  port,
});

export default app;
