import { badRequest, notFound } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: { amka?: string } }
) {
  const amka = params?.amka?.trim();
  if (!amka) {
    return badRequest("Invalid AMKA");
  }

  const patient = await prisma.patient.findUnique({
    where: { AMKA: amka },
    include: {
      prescription: {
        include: {
          doctor: true,
          prescriptioncontainsdrug: {
            include: { drug: true },
          },
        },
        orderBy: { pr_date: "desc" },
      },
      transaction: {
        include: {
          pharmacist: true,
          transactiondispensesdrug: {
            include: { drug: true },
          },
        },
        orderBy: { date: "desc" },
      },
    },
  });

  if (!patient) {
    return notFound("Patient not found");
  }

  return Response.json(patient);
}
