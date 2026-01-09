import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim();

  const drugs = await prisma.drug.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q } },
            { barcode: { contains: q } },
            { administr: { contains: q } },
            { dosage: { contains: q } },
            { size: { contains: q } },
          ],
        }
      : undefined,
    orderBy: { name: "asc" },
    take: 100,
  });

  return Response.json(drugs);
}
