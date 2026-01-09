import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const patientAMKA = (searchParams.get("patientAMKA") ?? "").trim();

  const transactions = await prisma.transaction.findMany({
    where: patientAMKA ? { patient_AMKA: patientAMKA } : undefined,
    include: {
      patient: true,
      pharmacist: true,
    },
    orderBy: { date: "desc" },
    take: 50,
  });

  return Response.json(transactions);
}
