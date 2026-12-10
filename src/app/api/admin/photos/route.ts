import { createHash } from "node:crypto";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if ((session?.user as { role?: string })?.role !== "ADMIN") {
    return Response.json({ error: "Admin sign-in required" }, { status: 403 });
  }
  const data = Buffer.from(await request.arrayBuffer());
  if (data.length > 2 * 1024 * 1024) {
    return Response.json({ error: "Choose a photo under 2 MB." }, { status: 413 });
  }
  let type: string;
  if (data.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) type = "image/jpeg";
  else if (data.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) type = "image/png";
  else if (data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP") type = "image/webp";
  else return Response.json({ error: "Choose a JPEG, PNG or WebP photo." }, { status: 400 });
  const id = createHash("sha256").update(data).digest("hex");
  await prisma.productPhoto.upsert({ where: { id }, create: { id, type, data }, update: {} });
  return Response.json({ url: `/api/photos/${id}` });
}
