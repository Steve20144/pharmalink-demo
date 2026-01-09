import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  const rows = await prisma.$queryRawUnsafe("SELECT * FROM LowStockView");
  return Response.json(rows);
}
