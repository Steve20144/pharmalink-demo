import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  try {
    const tables = await prisma.$queryRawUnsafe<
      { TABLE_NAME: string }[]
    >(
      "SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'outofstock'"
    );

    if (!tables.length) {
      console.warn("OutOfStockView not found; returning empty list");
      return Response.json([]);
    }

    const rows = await prisma.$queryRawUnsafe("SELECT * FROM outofstock");
    return Response.json(rows);
  } catch (error) {
    console.error("OutOfStockView query failed", error);
    return Response.json([]);
  }
}
