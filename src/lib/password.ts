import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { z } from "zod";

const derive = promisify(scrypt);
export const registration = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(254).toLowerCase(),
  password: z.string().min(12).max(128)
});

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = await derive(password, salt, 64) as Buffer;
  return salt + ":" + key.toString("hex");
}

export async function matchesPassword(password: string, hash?: string) {
  const [salt, encoded] = (hash || "").split(":");
  const key = await derive(password, salt || "unregistered-account", 64) as Buffer;
  return Boolean(encoded && encoded.length === 128 && timingSafeEqual(key, Buffer.from(encoded, "hex")));
}
