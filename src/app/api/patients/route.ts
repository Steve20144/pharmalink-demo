import { badRequest } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

function parseDob(value: unknown): Date | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  const d = new Date(trimmed);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim();

  const patients = await prisma.patient.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q } },
            { AMKA: { contains: q } },
          ],
        }
      : undefined,
    orderBy: { name: "asc" },
    take: 50,
  });

  return Response.json(patients);
}

export async function POST(req: Request) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return badRequest("Invalid JSON body");
  }

  const AMKA = typeof body?.AMKA === "string" ? body.AMKA.trim() : "";
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const dob = parseDob(body?.dob);
  const emailRaw = typeof body?.email === "string" ? body.email.trim() : "";
  const email = emailRaw ? emailRaw : null;

  if (!AMKA || AMKA.length > 15) {
    return badRequest("Invalid AMKA");
  }
  if (!name) {
    return badRequest("Invalid name");
  }
  if (!dob) {
    return badRequest("Invalid dob");
  }
  if (email && email.length > 50) {
    return badRequest("Invalid email");
  }

  try {
    const created = await prisma.patient.create({
      data: {
        AMKA,
        name,
        dob,
        email,
      },
    });
    return Response.json(created, { status: 201 });
  } catch (err: any) {
    // Prisma unique constraint violation
    if (err?.code === "P2002") {
      return Response.json(
        { error: "Patient already exists (duplicate AMKA or email)" },
        { status: 409 }
      );
    }
    console.error("Failed to create patient", err);
    return Response.json({ error: "Failed to create patient" }, { status: 500 });
  }
}
