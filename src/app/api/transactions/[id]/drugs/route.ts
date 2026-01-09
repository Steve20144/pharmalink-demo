import { badRequest, notFound } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: { id?: string } }
) {
  const id = Number(params?.id);
  if (!Number.isInteger(id)) {
    return badRequest("Invalid transaction id");
  }

  const items = await prisma.transactiondispensesdrug.findMany({
    where: { trans_id: id },
    include: { drug: true },
  });

  if (items.length === 0) {
    return notFound("Transaction not found");
  }

  return Response.json(items);
}
