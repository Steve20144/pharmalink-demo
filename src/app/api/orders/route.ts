import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const supplierIdParam = searchParams.get("supplierId");
  const supplierId = supplierIdParam ? Number(supplierIdParam) : undefined;

  const orders = await prisma.order.findMany({
    where: supplierId ? { supplier_id: supplierId } : undefined,
    include: {
      supplier: true,
      ordercontainsdrug: {
        include: {
          drug: true,
        },
      },
    },
    orderBy: { date: "desc" },
    take: 50,
  });

  return Response.json(orders);
}
