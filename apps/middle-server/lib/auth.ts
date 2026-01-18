import { prisma } from "./prisma";

export function extractBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.slice(7);
}

export async function verifyAccessToken(token: string) {
  const accessToken = await prisma.accessToken.findUnique({
    where: { token },
    include: { apiClient: true },
  });

  if (!accessToken) {
    throw new Error("Invalid token");
  }

  // 期限切れは削除しておく
  if (accessToken.expiresAt < new Date()) {
    await prisma.accessToken.delete({
      where: { id: accessToken.id },
    });
    throw new Error("Token expired");
  }

  return accessToken;
}
