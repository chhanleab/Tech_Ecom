import { Prisma } from "@prisma/client";
import { hashPassword, registration } from "@/lib/password";
import { allowAuthAttempt } from "@/lib/auth-limit";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const parsed = registration.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Enter your name, a valid email and a password of 12 to 128 characters." }, { status: 400 });
  const { name, email, password } = parsed.data;
  const ip = request.headers.get("x-real-ip") || "local";
  if (!await allowAuthAttempt("register", ip)) return Response.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  const conflict = () => Response.json({ error: "Unable to create this account. If you already have an account, sign in using your original method." }, { status: 409 });
  if (email === process.env.THYNET_OWNER_EMAIL?.toLowerCase()) return conflict();
  try {
    const hash = await hashPassword(password);
    await prisma.user.create({ data: { name, email, passwordCredential: { create: { hash } } }, select: { id: true } });
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return conflict();
    throw error;
  }
}
