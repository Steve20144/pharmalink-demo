import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  await prisma.$queryRaw`SELECT 1 as ok`;
  return Response.json({ ok: true });
}
