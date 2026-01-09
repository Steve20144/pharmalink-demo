import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const patientAMKA = (searchParams.get("patientAMKA") ?? "").trim();
  const doctorAMKA = (searchParams.get("doctorAMKA") ?? "").trim();

  const filters = [] as Record<string, string>[];
  if (patientAMKA) {
    filters.push({ patient_AMKA: patientAMKA });
  }
  if (doctorAMKA) {
    filters.push({ doctor_AMKA: doctorAMKA });
  }

  const prescriptions = await prisma.prescription.findMany({
    where: filters.length ? { AND: filters } : undefined,
    include: {
      patient: true,
      doctor: true,
    },
    orderBy: { pr_date: "desc" },
    take: 50,
  });

  return Response.json(prescriptions);
}
