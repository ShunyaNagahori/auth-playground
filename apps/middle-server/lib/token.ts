import { randomUUID } from "node:crypto";

export const generateToken = () => {
  return randomUUID();
};

// 30 minutes
export const generateExpiresAt = (minutes: number) => {
  const now = new Date();
  now.setMinutes(now.getMinutes() + minutes);
  return now;
};
