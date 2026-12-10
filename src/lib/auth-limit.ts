import { createHash } from "node:crypto";
import { prisma } from "./prisma";

export async function allowAuthAttempt(action: "register" | "login", ip: string) {
  const interval = 15 * 60_000;
  const window = Math.floor(Date.now() / interval);
  const id = createHash("sha256").update([action, ip, window].join(":")).digest("hex");
  const expires = new Date((window + 1) * interval);
  await prisma.$executeRaw`INSERT INTO AuthAttempt (id, attempts, expires) VALUES (${id}, 1, ${expires}) ON DUPLICATE KEY UPDATE attempts = attempts + 1`;
  const entry = await prisma.authAttempt.findUniqueOrThrow({ where: { id } });
  if (entry.attempts === 1) await prisma.authAttempt.deleteMany({ where: { expires: { lt: new Date(window * interval) } } });
  return entry.attempts <= (action === "register" ? 10 : 50);
}
