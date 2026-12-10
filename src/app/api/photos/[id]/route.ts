import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  if (!/^[a-f0-9]{64}$/.test(params.id)) return new Response(null, { status: 404 });
  const photo = await prisma.productPhoto.findUnique({ where: { id: params.id } });
  if (!photo) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(photo.data), { headers: {
    "Content-Type": photo.type,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "public, max-age=31536000, immutable"
  } });
}
